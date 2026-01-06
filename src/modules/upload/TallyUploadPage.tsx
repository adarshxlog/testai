import { useState } from 'react';
import { Upload as UploadIcon, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { uploadTallyToS3AndGateway, TallyUploadResponse } from '@/services/integrations.api';
import { toast } from 'react-toastify';

type Duration = '1year' | '2year';

const TALLY_RELEASE_OPTIONS = [
  { label: 'ERP', value: 'ERP' },
  { label: 'Prime', value: 'Prime' },
  { label: 'Prime EL', value: 'Prime EL' },
  { label: 'Others', value: 'Others' },
];

interface TallyInfo {
  release: string;
  version: string;
  customReleaseName: string;
  others: boolean;
}

type UploadStep = 'idle' | 'uploading' | 'step1' | 'step2' | 'completed' | 'error';

export default function TallyUploadPage() {
  // Basic fields
  const [clientId, setClientId] = useState('');
  const [notes, setNotes] = useState('no note');
  const [uploadedBy, setUploadedBy] = useState('');
  const [duration, setDuration] = useState<Duration>('1year');
  const [singleTally, setSingleTally] = useState<boolean>(false);

  // File states
  const [currentYearFile, setCurrentYearFile] = useState<File | null>(null);
  const [previousYearFile, setPreviousYearFile] = useState<File | null>(null);

  // Credentials - Current Year
  const [currentYearUsername, setCurrentYearUsername] = useState('');
  const [currentYearPassword, setCurrentYearPassword] = useState('');
  const [currentYearCompany, setCurrentYearCompany] = useState('');
  const [currentYearTallyInfo, setCurrentYearTallyInfo] = useState<TallyInfo>({
    release: TALLY_RELEASE_OPTIONS[0].value,
    version: '',
    customReleaseName: '',
    others: false,
  });

  // Credentials - Previous Year
  const [previousYearUsername, setPreviousYearUsername] = useState('');
  const [previousYearPassword, setPreviousYearPassword] = useState('');
  const [previousYearCompany, setPreviousYearCompany] = useState('');
  const [previousYearTallyInfo, setPreviousYearTallyInfo] = useState<TallyInfo>({
    release: TALLY_RELEASE_OPTIONS[0].value,
    version: '',
    customReleaseName: '',
    others: false,
  });

  // Options
  const [inventoryModuleValid, setInventoryModuleValid] = useState<boolean>(true);
  const [closingStockEntries, setClosingStockEntries] = useState<boolean>(false);

  // Upload states
  const [uploadStep, setUploadStep] = useState<UploadStep>('idle');
  const [uploadResponse, setUploadResponse] = useState<TallyUploadResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, isPreviousYear: boolean = false) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.name.toLowerCase().endsWith('.zip')
    );
    if (files.length === 0) return;
    if (isPreviousYear) {
      setPreviousYearFile(files[0]);
    } else {
      setCurrentYearFile(files[0]);
    }
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>, isPreviousYear: boolean = false) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    const zipFiles = files.filter((f) => f.name.toLowerCase().endsWith('.zip'));
    if (zipFiles.length === 0) return;
    if (isPreviousYear) {
      setPreviousYearFile(zipFiles[0]);
    } else {
      setCurrentYearFile(zipFiles[0]);
    }
  };

  const validateForm = (): boolean => {
    if (!clientId.trim()) {
      toast.error('Please enter Client ID');
      return false;
    }
    if (!uploadedBy.trim()) {
      toast.error('Please enter Uploaded By email');
      return false;
    }
    if (!currentYearFile) {
      toast.error('Please select current year file');
      return false;
    }
    if (duration === '2year' && !singleTally && !previousYearFile) {
      toast.error('Please select previous year file');
      return false;
    }
    if (!currentYearUsername || !currentYearPassword || !currentYearCompany) {
      toast.error('Please fill all current year credentials');
      return false;
    }
    if (!currentYearTallyInfo.version) {
      toast.error('Please enter current year Tally version');
      return false;
    }
    if (currentYearTallyInfo.release === 'Others' && !currentYearTallyInfo.customReleaseName) {
      toast.error('Please enter custom release name for current year');
      return false;
    }
    if (duration === '2year' && !singleTally) {
      if (!previousYearUsername || !previousYearPassword || !previousYearCompany) {
        toast.error('Please fill all previous year credentials');
        return false;
      }
      if (!previousYearTallyInfo.version) {
        toast.error('Please enter previous year Tally version');
        return false;
      }
      if (previousYearTallyInfo.release === 'Others' && !previousYearTallyInfo.customReleaseName) {
        toast.error('Please enter custom release name for previous year');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setUploadStep('uploading');
    setErrorMessage('');
    setUploadResponse(null);

    try {
      const formData = new FormData();

      // Add files
      formData.append('files', currentYearFile!);
      if (duration === '2year' && !singleTally && previousYearFile) {
        formData.append('files', previousYearFile);
      }

      // Add basic fields
      formData.append('client_id', clientId);
      formData.append('notes', notes);
      formData.append('uploaded_by', uploadedBy);
      formData.append('software_type', 'tally');
      formData.append('period_in_years', duration === '2year' ? '2' : '1');
      formData.append('single_tally', singleTally.toString());

      // Add current year credentials
      formData.append('current_year_username', currentYearUsername);
      formData.append('current_year_password', currentYearPassword);
      formData.append('current_year_company', currentYearCompany);
      formData.append('current_year_release', currentYearTallyInfo.release);
      formData.append('current_year_version', currentYearTallyInfo.version);
      formData.append('current_year_others', currentYearTallyInfo.others.toString());
      if (currentYearTallyInfo.customReleaseName) {
        formData.append('current_year_custom_release', currentYearTallyInfo.customReleaseName);
      }

      // Add previous year credentials if needed
      if (duration === '2year' && !singleTally) {
        formData.append('previous_year_username', previousYearUsername);
        formData.append('previous_year_password', previousYearPassword);
        formData.append('previous_year_company', previousYearCompany);
        formData.append('previous_year_release', previousYearTallyInfo.release);
        formData.append('previous_year_version', previousYearTallyInfo.version);
        formData.append('previous_year_others', previousYearTallyInfo.others.toString());
        if (previousYearTallyInfo.customReleaseName) {
          formData.append('previous_year_custom_release', previousYearTallyInfo.customReleaseName);
        }
      }

      // Add options
      formData.append('inventory_module_is_valid', inventoryModuleValid.toString());
      formData.append('closing_stock_entries_included', closingStockEntries.toString());

      // Show Step 1 progress
      setUploadStep('step1');
      toast.info('Step 1: Uploading file to S3...');

      // Call API
      const response = await uploadTallyToS3AndGateway(formData);

      // Show Step 2 progress
      setUploadStep('step2');
      toast.info('Step 2: Processing with Tally Gateway...');

      setUploadResponse(response);
      setUploadStep('completed');
      toast.success('Upload completed successfully!');
    } catch (error: any) {
      setUploadStep('error');
      const errorMsg =
        error?.response?.data?.message || error?.message || 'Upload failed. Please try again.';
      setErrorMessage(errorMsg);
      toast.error(errorMsg);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6">Tally File Upload</h1>

      {/* Progress Indicator */}
      {uploadStep !== 'idle' && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {uploadStep === 'step1' || uploadStep === 'step2' || uploadStep === 'completed' ? (
                  <CheckCircle className="text-green-600" size={20} />
                ) : uploadStep === 'uploading' ? (
                  <Loader2 className="animate-spin text-blue-600" size={20} />
                ) : (
                  <AlertCircle className="text-red-600" size={20} />
                )}
                <span className="font-medium">Step 1: Upload to S3</span>
              </div>
              {uploadStep === 'step1' && (
                <div className="ml-7 text-sm text-gray-600">Uploading file to S3 bucket...</div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {uploadStep === 'step2' || uploadStep === 'completed' ? (
                  <CheckCircle className="text-green-600" size={20} />
                ) : uploadStep === 'uploading' || uploadStep === 'step1' ? (
                  <Loader2 className="animate-spin text-blue-600" size={20} />
                ) : (
                  <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />
                )}
                <span className="font-medium">Step 2: Tally Gateway Processing</span>
              </div>
              {uploadStep === 'step2' && (
                <div className="ml-7 text-sm text-gray-600">Calling Tally Gateway API...</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success Response */}
      {uploadStep === 'completed' && uploadResponse && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">Upload Successful!</h3>
          <div className="text-sm text-green-700 space-y-1">
            <p>
              <strong>Instance ID:</strong> {uploadResponse.step2.instanceId}
            </p>
            {uploadResponse.step2.updated_config?.process_id && (
              <p>
                <strong>Process ID:</strong> {uploadResponse.step2.updated_config.process_id}
              </p>
            )}
            <p>
              <strong>S3 URI:</strong> {uploadResponse.step1.s3Uri}
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {uploadStep === 'error' && errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="font-semibold text-red-800 mb-2">Upload Failed</h3>
          <p className="text-sm text-red-700">{errorMessage}</p>
        </div>
      )}

      <div className="space-y-6">
        {/* Basic Information */}
        <div className="border rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          <div className="space-y-3">
            <input
              placeholder="Client ID *"
              className="p-2 border rounded w-full"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            />
            <input
              placeholder="Uploaded By (Email) *"
              type="email"
              className="p-2 border rounded w-full"
              value={uploadedBy}
              onChange={(e) => setUploadedBy(e.target.value)}
            />
            <input
              placeholder="Notes"
              className="p-2 border rounded w-full"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Duration Selection */}
        <div className="border rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">Duration</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <label className="font-medium">Period:</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as Duration)}
                className="p-2 border rounded"
              >
                <option value="1year">1 Year</option>
                <option value="2year">2 Years</option>
              </select>
            </div>
            {duration === '2year' && (
              <div className="flex items-center gap-4">
                <label className="font-medium">Single Tally:</label>
                <select
                  value={singleTally.toString()}
                  onChange={(e) => setSingleTally(e.target.value === 'true')}
                  className="p-2 border rounded"
                >
                  <option value="false">False</option>
                  <option value="true">True</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* File Upload - Current Year */}
        <div className="border rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">Current Year File (.zip) *</h2>
          <div
            onDrop={(e) => handleDrop(e, false)}
            onDragOver={(e) => e.preventDefault()}
            className="p-6 border-2 border-dashed rounded text-center cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
          >
            <input
              type="file"
              accept=".zip"
              className="hidden"
              id="currentYearFile"
              onChange={(e) => handleFilePick(e, false)}
            />
            <label htmlFor="currentYearFile" className="block cursor-pointer">
              <UploadIcon className="inline mr-2" size={18} />
              {currentYearFile?.name || 'Click or drag .zip file here'}
            </label>
          </div>
        </div>

        {/* File Upload - Previous Year (if 2 years and not single tally) */}
        {duration === '2year' && !singleTally && (
          <div className="border rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-4">Previous Year File (.zip) *</h2>
            <div
              onDrop={(e) => handleDrop(e, true)}
              onDragOver={(e) => e.preventDefault()}
              className="p-6 border-2 border-dashed rounded text-center cursor-pointer bg-gray-50 hover:bg-gray-100 transition"
            >
              <input
                type="file"
                accept=".zip"
                className="hidden"
                id="previousYearFile"
                onChange={(e) => handleFilePick(e, true)}
              />
              <label htmlFor="previousYearFile" className="block cursor-pointer">
                <UploadIcon className="inline mr-2" size={18} />
                {previousYearFile?.name || 'Click or drag .zip file here'}
              </label>
            </div>
          </div>
        )}

        {/* Current Year Credentials */}
        <div className="border rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">Current Year Credentials *</h2>
          <div className="space-y-3">
            <input
              placeholder="Username *"
              className="p-2 border rounded w-full"
              value={currentYearUsername}
              onChange={(e) => setCurrentYearUsername(e.target.value)}
            />
            <input
              placeholder="Password *"
              type="password"
              className="p-2 border rounded w-full"
              value={currentYearPassword}
              onChange={(e) => setCurrentYearPassword(e.target.value)}
            />
            <input
              placeholder="Company *"
              className="p-2 border rounded w-full"
              value={currentYearCompany}
              onChange={(e) => setCurrentYearCompany(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                className="p-2 border rounded"
                value={currentYearTallyInfo.release}
                onChange={(e) =>
                  setCurrentYearTallyInfo({
                    ...currentYearTallyInfo,
                    release: e.target.value,
                    others: e.target.value === 'Others',
                  })
                }
              >
                {TALLY_RELEASE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {currentYearTallyInfo.release === 'Others' && (
                <input
                  placeholder="Custom Release Name *"
                  className="p-2 border rounded w-full"
                  value={currentYearTallyInfo.customReleaseName}
                  onChange={(e) =>
                    setCurrentYearTallyInfo({
                      ...currentYearTallyInfo,
                      customReleaseName: e.target.value,
                    })
                  }
                />
              )}
              <input
                placeholder="Version *"
                className="p-2 border rounded w-full"
                value={currentYearTallyInfo.version}
                onChange={(e) =>
                  setCurrentYearTallyInfo({ ...currentYearTallyInfo, version: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* Previous Year Credentials (if 2 years and not single tally) */}
        {duration === '2year' && !singleTally && (
          <div className="border rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-4">Previous Year Credentials *</h2>
            <div className="space-y-3">
              <input
                placeholder="Username *"
                className="p-2 border rounded w-full"
                value={previousYearUsername}
                onChange={(e) => setPreviousYearUsername(e.target.value)}
              />
              <input
                placeholder="Password *"
                type="password"
                className="p-2 border rounded w-full"
                value={previousYearPassword}
                onChange={(e) => setPreviousYearPassword(e.target.value)}
              />
              <input
                placeholder="Company *"
                className="p-2 border rounded w-full"
                value={previousYearCompany}
                onChange={(e) => setPreviousYearCompany(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  className="p-2 border rounded"
                  value={previousYearTallyInfo.release}
                  onChange={(e) =>
                    setPreviousYearTallyInfo({
                      ...previousYearTallyInfo,
                      release: e.target.value,
                      others: e.target.value === 'Others',
                    })
                  }
                >
                  {TALLY_RELEASE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {previousYearTallyInfo.release === 'Others' && (
                  <input
                    placeholder="Custom Release Name *"
                    className="p-2 border rounded w-full"
                    value={previousYearTallyInfo.customReleaseName}
                    onChange={(e) =>
                      setPreviousYearTallyInfo({
                        ...previousYearTallyInfo,
                        customReleaseName: e.target.value,
                      })
                    }
                  />
                )}
                <input
                  placeholder="Version *"
                  className="p-2 border rounded w-full"
                  value={previousYearTallyInfo.version}
                  onChange={(e) =>
                    setPreviousYearTallyInfo({ ...previousYearTallyInfo, version: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* Options */}
        <div className="border rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">Options</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="inventoryModule"
                checked={inventoryModuleValid}
                onChange={(e) => setInventoryModuleValid(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="inventoryModule" className="cursor-pointer">
                Inventory Module is Valid
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="closingStock"
                checked={closingStockEntries}
                onChange={(e) => setClosingStockEntries(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="closingStock" className="cursor-pointer">
                Closing Stock Entries Included
              </label>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={uploadStep === 'uploading' || uploadStep === 'step1' || uploadStep === 'step2'}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {uploadStep === 'uploading' || uploadStep === 'step1' || uploadStep === 'step2'
            ? 'Processing...'
            : 'Upload & Process'}
        </button>
      </div>
    </div>
  );
}

