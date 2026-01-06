import { useEffect, useMemo, useState } from 'react';
import { Upload as UploadIcon, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { uploadTallyToS3AndGateway, TallyUploadResponse, zohoConnect, zohoExtract, zohoSchedule } from '@/services/integrations.api';
import { toast } from 'react-toastify';

type Provider = 'tally' | 'zoho';

const TALLY_RELEASE_OPTIONS = [
    { label: 'ERP', value: 'ERP' }, 
    { label: 'Prime', value: 'Prime' },
    { label: 'Prime EL', value: 'Prime EL' },
    { label: 'Others', value: 'Others' },
];

// Interface for Tally Release/Version details
interface TallyInfo {
    release: string;
    version: string;
    customReleaseName: string;
    others: boolean;
}

export default function UploadPage() {
  const [provider, setProvider] = useState<Provider>('tally');

  // Tally state
  const [duration, setDuration] = useState<'1year' | '2year'>('1year');
  const [sameTally, setSameTally] = useState<boolean>(false);
  const [files, setFiles] = useState<File[]>([]);
  const [file2, setFile2] = useState<File | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [client_id, setClientId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<'idle' | 'uploading' | 'step1' | 'step2' | 'completed' | 'error'>('idle');
  const [uploadResponse, setUploadResponse] = useState<TallyUploadResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [notes, setNotes] = useState('no note');
  const [uploadedBy, setUploadedBy] = useState('');
  const [inventoryModuleValid, setInventoryModuleValid] = useState<boolean>(true);
  const [closingStockEntries, setClosingStockEntries] = useState<boolean>(false);

  const [tallyInfo1, setTallyInfo1] = useState<TallyInfo>({ 
    release: TALLY_RELEASE_OPTIONS[0].value, 
    version: '', 
    customReleaseName: '', 
    others: false,
  });
    const [tallyInfo2, setTallyInfo2] = useState<TallyInfo>({ 
    release: TALLY_RELEASE_OPTIONS[0].value, 
    version: '', 
    customReleaseName: '', 
    others: false,
   });
  
  const getReleaseName = (tallyInfo: TallyInfo) => tallyInfo.release === 'Others' ? tallyInfo.customReleaseName : tallyInfo.release;

  // Zoho state
  const [zoho, setZoho] = useState({ clientId: '', clientSecret: '', orgId: '', refreshToken: '' });
  const [zohoConnected, setZohoConnected] = useState(false);
  const [showRefreshChoice, setShowRefreshChoice] = useState<null | 'automatic' | 'manual'>(null);
  const [autoInterval, setAutoInterval] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
 

  
  // Manual refresh limit (2/day)
  const manualRefreshInfo = useMemo(() => {
    const raw = localStorage.getItem('zoho_manual_refresh');
    if (!raw) return { date: '', count: 0 };
    try { return JSON.parse(raw); } catch { return { date: '', count: 0 }; }
  }, []);

  function incManualRefresh() {
    const today = new Date().toISOString().slice(0, 10);
    let { date, count } = manualRefreshInfo;
    if (date !== today) { date = today; count = 0; }
    count += 1;
    localStorage.setItem('zoho_manual_refresh', JSON.stringify({ date, count }));
  }

  const canManualRefresh = () => {
    const today = new Date().toISOString().slice(0, 10);
    const info = manualRefreshInfo;
    if (info.date !== today) return true;
    return (info.count || 0) < 2;
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, second = false) => {
    e.preventDefault();
    const f = Array.from(e.dataTransfer.files).filter((x) => x.name.toLowerCase().endsWith('.zip'));
    if (f.length === 0) return;
    if (second) setFile2(f[0]);
    else setFiles([f[0]]);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>, second = false) => {
    const list = e.target.files ? Array.from(e.target.files) : [];
    const zips = list.filter((x) => x.name.toLowerCase().endsWith('.zip'));
    if (zips.length === 0) return;
    if (second) setFile2(zips[0]);
    else setFiles([zips[0]]);
  };



const submitTally = async () => {
    if (!client_id.trim()) {
        toast.error('Please enter Client ID');
        return;
    }
    if (!uploadedBy.trim()) {
        toast.error('Please enter Uploaded By email');
        return;
    }
    if (!files.length) {
        toast.error('Please select current year file');
        return;
    }
    if (duration === '2year' && !sameTally && !file2) {
        toast.error('Please select previous year file');
        return;
    }
    if (!username || !password || !company) {
        toast.error('Please fill all credentials');
        return;
    }
    if (!tallyInfo1.version) {
        toast.error('Please enter Tally version');
        return;
    }
    if (tallyInfo1.release === 'Others' && !tallyInfo1.customReleaseName) {
        toast.error('Please enter custom release name');
        return;
    }
    if (duration === '2year' && !sameTally) {
        if (!tallyInfo2.version) {
            toast.error('Please enter previous year Tally version');
            return;
        }
        if (tallyInfo2.release === 'Others' && !tallyInfo2.customReleaseName) {
            toast.error('Please enter previous year custom release name');
            return;
        }
    }

    setUploading(true);
    setUploadStep('uploading');
    setErrorMessage('');
    setUploadResponse(null);

    try {
        const formData = new FormData();

        // Add files
        formData.append('files', files[0]);
        if (duration === '2year' && !sameTally && file2) {
            formData.append('files', file2);
        }

        // Add basic fields
        formData.append('client_id', client_id);
        formData.append('notes', notes);
        formData.append('uploaded_by', uploadedBy);
        formData.append('software_type', 'tally');
        formData.append('period_in_years', duration === '2year' ? '2' : '1');
        formData.append('single_tally', sameTally.toString());

        // Add current year credentials
        formData.append('current_year_username', username);
        formData.append('current_year_password', password);
        formData.append('current_year_company', company);
        formData.append('current_year_release', tallyInfo1.release);
        formData.append('current_year_version', tallyInfo1.version);
        formData.append('current_year_others', tallyInfo1.others.toString());
        if (tallyInfo1.customReleaseName) {
            formData.append('current_year_custom_release', tallyInfo1.customReleaseName);
        }

        // Add previous year credentials if needed
        if (duration === '2year' && !sameTally) {
            formData.append('previous_year_username', username);
            formData.append('previous_year_password', password);
            formData.append('previous_year_company', company);
            formData.append('previous_year_release', tallyInfo2.release);
            formData.append('previous_year_version', tallyInfo2.version);
            formData.append('previous_year_others', tallyInfo2.others.toString());
            if (tallyInfo2.customReleaseName) {
                formData.append('previous_year_custom_release', tallyInfo2.customReleaseName);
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
    } catch (e: any) {
        setUploadStep('error');
        const errorMsg = e?.response?.data?.message || e?.message || 'Upload failed. Please try again.';
        setErrorMessage(errorMsg);
        toast.error(errorMsg);
    } finally {
        setUploading(false);
    }
};


  const connectZoho = async () => {
    try {
      const res = await zohoConnect(zoho);
      toast.success(res.message || 'Connected');
      setZohoConnected(true);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Connection Failed. Please enter the correct credentials');
      setZohoConnected(false);
    }
  };

  const extractZoho = async () => {
    try {
      await zohoExtract();
      toast.success('Extraction triggered');
      setShowRefreshChoice('automatic');
    } catch (e: any) {
      toast.error('Failed to trigger extraction');
    }
  };

  const scheduleAutomatic = async () => {
    if (!scheduleTime || (autoInterval !== 'daily' && !scheduleDate)) {
      setShowScheduleModal(true);
      return;
    }
    
    try {
      await zohoSchedule({ 
        mode: 'automatic', 
        interval: autoInterval,
        scheduledDate: autoInterval === 'daily' ? null : scheduleDate,
        scheduledTime: scheduleTime
      });
      toast.success('Automatic refresh scheduled');
      setShowScheduleModal(false);
    } catch {
      toast.error('Failed to schedule');
    }
  };

  const confirmSchedule = async () => {
    if (!scheduleTime || (autoInterval !== 'daily' && !scheduleDate)) {
      toast.error(autoInterval === 'daily' ? 'Please select time' : 'Please select both date and time');
      return;
    }
    await scheduleAutomatic();
  };

  const manualRefresh = async () => {
    if (!canManualRefresh()) {
      toast.info('Manual refresh limit reached (2/day)');
      return;
    }
    try {
      await zohoExtract();
      incManualRefresh();
      toast.success('Manual refresh triggered');
    } catch {
      toast.error('Failed to trigger manual refresh');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Upload</h1>

      <div className="mb-6">
        <label className="mr-3 font-medium">Data Source:</label>
        <select value={provider} onChange={(e) => setProvider(e.target.value as Provider)} className="p-2 border rounded">
          <option value="tally">Tally</option>
          <option value="zoho">Zoho</option>
        </select>
      </div>

      {provider === 'tally' && (
        <div className="space-y-6">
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

          <div className="mb-4">
            <input placeholder="Client ID *" className="p-2 border rounded w-full" value={client_id} onChange={(e)=>setClientId(e.target.value)} />
          </div>
          <div className="mb-4">
            <input placeholder="Uploaded By (Email) *" type="email" className="p-2 border rounded w-full" value={uploadedBy} onChange={(e)=>setUploadedBy(e.target.value)} />
          </div>
          <div className="mb-4">
            <input placeholder="Notes" className="p-2 border rounded w-full" value={notes} onChange={(e)=>setNotes(e.target.value)} />
          </div>
         <div className="mb-4 flex items-center">
          <label className="mr-3 font-medium">Duration:</label>
           <select 
             value={duration} 
             onChange={(e) => setDuration(e.target.value as '1year' | '2year')} 
             className="p-2 border rounded"
           >
          <option value="1year">1 Year</option>
          <option value="2year">2 Years</option>
          </select>
       </div>

          {duration === '2year' && (
            <div className="mb-4 flex items-center">
              <label className="mr-3 font-medium">Single Tally:</label>
              <select 
                value={sameTally.toString()} 
                onChange={(e) => setSameTally(e.target.value === 'true')} 
                className="p-2 border rounded"
              >
                <option value="false">False</option> {/* Default value is False/Different Tally */}
                <option value="true">True</option>
              </select>
            </div>
          )}
          <div className="mb-4 space-y-3">
            <input placeholder="Username *" className="p-2 border rounded w-full" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input placeholder="Password *" type="password" className="p-2 border rounded w-full" value={password} onChange={(e) => setPassword(e.target.value)} />
            <input placeholder="Company *" className="p-2 border rounded w-full" value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>

          {/* Options */}
          <div className="mb-4 border rounded p-4">
            <h3 className="font-medium mb-3">Options</h3>
            <div className="space-y-2">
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
          {/* Single or first file */}
          <div className="border rounded p-4">
            <div className="font-medium mb-2">{duration==='2year' && !sameTally ? 'Current Year' : 'Current Year'} (.zip)</div>
            <div onDrop={(e)=>handleDrop(e)} onDragOver={(e)=>e.preventDefault()} className="p-6 border-2 border-dashed rounded text-center cursor-pointer bg-gray-50">
              <input type="file" accept=".zip" className="hidden" id="file1" onChange={(e)=>handleFilePick(e)} />
              <label htmlFor="file1" className="block">
                <UploadIcon className="inline mr-2" size={18} />
                {files[0]?.name || 'Click or drag .zip file here'}
              </label>
            </div>
            <div className="mt-4">
                            
                   <div className="grid grid-cols-2 gap-3">
                        {/* Tally Release Selection 1 */}
                        <select className="p-2 border rounded" value={tallyInfo1.release} onChange={(e) => setTallyInfo1({ ...tallyInfo1, release: e.target.value, others: e.target.value === 'Others' })}>
                          {TALLY_RELEASE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        
                        {/* 2. Custom Release Name Input (Conditional) */}
                        {tallyInfo1.release === 'Others' && (
                        <input 
                          placeholder=" Release " 
                          className="p-2 border rounded w-full" 
                          value={tallyInfo1.customReleaseName} 
                          onChange={(e) => setTallyInfo1({ ...tallyInfo1, customReleaseName: e.target.value })} 
                        />
                        )}
                                
                         {/* Version Input 1 */}
                         <input 
                            placeholder="Version"
                            className="p-2 border rounded w-full" 
                            value={tallyInfo1.version} 
                            onChange={(e) => setTallyInfo1({ ...tallyInfo1, version: e.target.value })} 
                          />


                     </div>
                  </div>
             </div>

          {duration==='2year' && !sameTally && (
            <div className="border rounded p-4">
              <div className="font-medium mb-2">Previous Year (.zip)</div>
              <div onDrop={(e)=>handleDrop(e, true)} onDragOver={(e)=>e.preventDefault()} className="p-6 border-2 border-dashed rounded text-center cursor-pointer bg-gray-50">
                <input type="file" accept=".zip" className="hidden" id="file2" onChange={(e)=>handleFilePick(e, true)} />
                <label htmlFor="file2" className="block">
                  <UploadIcon className="inline mr-2" size={18} />
                  {file2?.name || 'Click or drag .zip file here'}
                </label>
              </div>
              <div className="mt-4">
                      
                          <div className="grid grid-cols-2 gap-3">
                             {/* Tally Release Selection 2 */}
                             <select className="p-2 border rounded" value={tallyInfo2.release} onChange={(e) => setTallyInfo2({ ...tallyInfo2, release: e.target.value, others: e.target.value === 'Others' })}>
                             {TALLY_RELEASE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                             </select>

                             {/* 2. Custom Release Name Input (Conditional) */}
                             {tallyInfo2.release === 'Others' && (
                             <input 
                              placeholder=" Release " 
                              className="p-2 border rounded w-full" 
                              value={tallyInfo2.customReleaseName} 
                              onChange={(e) => setTallyInfo2({ ...tallyInfo2, customReleaseName: e.target.value })} 
                              />
                             )}
                                    
                            {/* Version Input 1 */}
                            <input 
                              placeholder="Version"
                              className="p-2 border rounded w-full" 
                              value={tallyInfo2.version} 
                              onChange={(e) => setTallyInfo2({ ...tallyInfo2, version: e.target.value })} 
                            />
                          </div>
              </div>
            </div>
          )}

          <button 
            onClick={submitTally} 
            disabled={uploading || uploadStep === 'step1' || uploadStep === 'step2' || !files.length || (duration==='2year' && !sameTally && !file2)} 
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60 w-full"
          >
            {uploading || uploadStep === 'step1' || uploadStep === 'step2' ? 'Processing...' : 'Upload & Process'}
          </button>
        </div>
      )}

      {provider === 'zoho' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input className="p-2 border rounded" placeholder="Client id" value={zoho.clientId} onChange={(e)=>setZoho({...zoho, clientId: e.target.value})} />
            <input className="p-2 border rounded" placeholder="Client secret" value={zoho.clientSecret} onChange={(e)=>setZoho({...zoho, clientSecret: e.target.value})} />
            <input className="p-2 border rounded" placeholder="Org id" value={zoho.orgId} onChange={(e)=>setZoho({...zoho, orgId: e.target.value})} />
            {/* <input className="p-2 border rounded" placeholder="Redirect url" value={zoho.redirectUrl} onChange={(e)=>setZoho({...zoho, redirectUrl: e.target.value})} /> */}
            <input className="p-2 border rounded" placeholder="Refresh token" value={zoho.refreshToken} onChange={(e)=>setZoho({...zoho, refreshToken: e.target.value})} />
          </div>
          <div className="flex gap-3">
            <button onClick={connectZoho} className="px-4 py-2 bg-blue-600 text-white rounded">Connect</button>
            {zohoConnected && <button onClick={extractZoho} className="px-4 py-2 border rounded">Start Data Extraction</button>}
          </div>

          {zohoConnected && showRefreshChoice && (
            <div className="border rounded p-4">
              <div className="font-medium mb-2">Does the client want automatic refresh or manual refresh?</div>
              <div className="flex gap-3 mb-4">
                <label><input type="radio" checked={showRefreshChoice==='automatic'} onChange={()=>setShowRefreshChoice('automatic')} /> Automatic</label>
                <label><input type="radio" checked={showRefreshChoice==='manual'} onChange={()=>setShowRefreshChoice('manual')} /> Manual</label>
              </div>

              {showRefreshChoice==='automatic' && (
                <div className="space-y-3">
                  <div>
                    <label className="mr-3">Interval:</label>
                    <select className="p-2 border rounded" value={autoInterval} onChange={(e)=>setAutoInterval(e.target.value as any)}>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setShowScheduleModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded">Schedule</button>
                    <button onClick={manualRefresh} className="px-4 py-2 border rounded">Manual refresh now (max 2/day)</button>
                  </div>
                </div>
              )}

              {showRefreshChoice==='manual' && (
                <div>
                  <button onClick={manualRefresh} className="px-4 py-2 border rounded">Manual Refresh</button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Schedule Automatic Refresh</h3>
            
            <div className="space-y-4">
              {autoInterval !== 'daily' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Select Date:</label>
                  <input 
                    type="date" 
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium mb-2">Select Time:</label>
                <input 
                  type="time" 
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Repeat Interval:</label>
                <select 
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                  value={autoInterval} 
                  onChange={(e) => setAutoInterval(e.target.value as any)}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={confirmSchedule}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

