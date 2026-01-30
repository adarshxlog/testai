import { useEffect, useMemo, useState } from 'react';
import { Upload as UploadIcon, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { uploadTallyToS3AndGateway, TallyUploadResponse, zohoConnect, zohoExtract, zohoSchedule,

            
  zohoSchedulerConnect,
  zohoSchedulerTestConnection,
  checkClientExists, } from '@/services/integrations.api';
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
function SuccessDialog({ isOpen, onClose, message }: { isOpen: boolean; onClose: () => void; message: string }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800">Success!</h3>
        </div>
        <p className="text-slate-600 mb-6">{message}</p>
        <button
          onClick={onClose}
          className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition-all"
        >
          Close
        </button>
      </div>
    </div>
  );
}

function WarningDialog({ isOpen, onClose, message }: { isOpen: boolean; onClose: () => void; message: string }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800">Action Required</h3>
        </div>
        <p className="text-slate-600 mb-6">{message}</p>
        <button
          onClick={onClose}
          className="w-full px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold text-sm transition-all"
        >
          Got it
        </button>
      </div>
    </div>
  );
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
type ZohoStep = 'idle' | 'connecting' | 'processing';
  const [zohoStep, setZohoStep] = useState<ZohoStep>('idle');
  const [zoho, setZoho] = useState({ clientId: '', clientSecret: '', orgId: '', refreshToken: '', redirectUrl: '', uploadedBy: '' });
  const [zohoConnected, setZohoConnected] = useState(false);
  const [showRefreshChoice, setShowRefreshChoice] = useState<null | 'automatic' | 'manual'>('automatic');
  const [autoInterval, setAutoInterval] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  
  // New state for schedule tracking and dialogs
  const [isScheduled, setIsScheduled] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [successDialog, setSuccessDialog] = useState({ isOpen: false, message: '' });
  const [warningDialog, setWarningDialog] = useState({ isOpen: false, message: '' });
  const [clientExists, setClientExists] = useState(false);
  const [checkingClient, setCheckingClient] = useState(false);
  const [tallyClientExists, setTallyClientExists] = useState(false);
  

  const [manualRefreshInfo, setManualRefreshInfo] = useState({ date: '', count: 0 });

  useEffect(() => {
    const raw = localStorage.getItem('zoho_manual_refresh');
    if (!raw) {
      setManualRefreshInfo({ date: '', count: 0 });
      return;
    }
    try {
      setManualRefreshInfo(JSON.parse(raw));
    } catch {
      setManualRefreshInfo({ date: '', count: 0 });
    }
  }, []);

  function incManualRefresh() {
    const today = new Date().toISOString().slice(0, 10);
    let { date, count } = manualRefreshInfo;
    if (date !== today) { date = today; count = 0; }
    count += 1;
    const newInfo = { date, count };
    localStorage.setItem('zoho_manual_refresh', JSON.stringify(newInfo));
    setManualRefreshInfo(newInfo); 
  }

  const canManualRefresh = () => {
    const today = new Date().toISOString().slice(0, 10);
    const info = manualRefreshInfo;
    if (info.date !== today) return true;
    return (info.count || 0) < 20;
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


  const handleClientIdChange = async (value: string) => {
    setClientId(value);
    setClientExists(false);
    setTallyClientExists(false);
  };

  useEffect(() => {
    if (!client_id.trim()) {
      setTallyClientExists(false);
      return;
    }

    if (provider === 'tally') {
      const timer = setTimeout(async () => {
        try {
          setCheckingClient(true);
          await checkClientExists(client_id);
          setTallyClientExists(true);
        } catch (e: any) {
          setTallyClientExists(false);
          if (e.response?.status === 404) {
            setWarningDialog({
              isOpen: true,
              message: 'Client doesn not exist. Please onboard the client before proceeding'
            });
          }
        } finally {
          setCheckingClient(false);
        }
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [client_id, provider]);

  useEffect(() => {
    if (!client_id.trim()) {
      setClientExists(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setCheckingClient(true);
        await checkClientExists(client_id);
        setClientExists(true);
      } catch (e: any) {
        setClientExists(false);
        if (e.response?.status === 404) {
          setWarningDialog({
            isOpen: true,
            message: 'Client doesn not exist. Please onboard the client before proceeding'
          });
        }
      } finally {
        setCheckingClient(false);
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [client_id]);

  const connectZoho = async () => {
    console.log("SIMULATING ZOHO CONNECTION SUCCESS with:", zoho);
    await new Promise(resolve => setTimeout(resolve, 800)); 

    setZohoConnected(true);
    toast.success('Connected successfully!');
    setShowRefreshChoice('automatic');
    
    if (zoho.clientId === 'error') {
      toast.error('Simulated: Connection Failed (Invalid ID)');
      setZohoConnected(false);
      setShowRefreshChoice(null);
      return;
    }
  };

  const scheduleAutomaticRefresh = async () => {
    try {
      setIsScheduling(true);

      const configPayload = {
        client_id: client_id,
        software_type: "zoho",
        details: {
          connection_details: {
            client_id: zoho.clientId,
            client_secret: zoho.clientSecret,
            org_id: zoho.orgId,
            redirect_url: zoho.redirectUrl,
            refresh_token: zoho.refreshToken,
          },
          data_refresh: {
            type: 'auto' as 'auto',
            frequency: autoInterval,
          },
        },
        upload_by: zoho.uploadedBy,
      };

      await zohoSchedulerTestConnection(configPayload);
      
      setIsScheduled(true);
      toast.success('Automatic refresh scheduled successfully!');
    } catch (e: any) {
      console.error('Error response:', e.response?.data);
      const errorMsg = e.response?.data?.message || e.response?.data?.error || e.message || 'Failed to schedule';
      toast.error(errorMsg);
    } finally {
      setIsScheduling(false);
    }
  };

  

  const manualRefresh = async () => {
    // Check if automatic mode and not scheduled
    if (showRefreshChoice === 'automatic' && !isScheduled) {
      setWarningDialog({
        isOpen: true,
        message: 'Please schedule the automatic refresh first, or switch to manual mode to refresh now.'
      });
      return;
    }

    if (!canManualRefresh()) {
      toast.info('Manual refresh limit reached (20/day)');
      return;
    }

    try {
      setZohoStep('connecting');

      const configPayload = {
        client_id: client_id,
        software_type: "zoho",
        details: {
          connection_details: {
            client_id: zoho.clientId,
            client_secret: zoho.clientSecret,
            org_id: zoho.orgId,
            redirect_url: zoho.redirectUrl,
            refresh_token: zoho.refreshToken,
          },
          data_refresh: {
            type: (showRefreshChoice === 'manual' ? 'manual' : 'auto') as 'manual' | 'auto',
            frequency: showRefreshChoice === 'manual' ? null : autoInterval,
          },
        },
        upload_by: zoho.uploadedBy,
      };

      console.log('Payload being sent:', JSON.stringify(configPayload, null, 2));

      await zohoSchedulerConnect(configPayload);

      setZohoStep('processing'); 
      incManualRefresh();
      
      setSuccessDialog({
        isOpen: true,
        message: 'Data refresh initiated successfully! Processing... Mail will be sent upon completion.'
      });

    } catch (e: any) {
      setZohoStep('idle');
      console.error('Error response:', e.response?.data);
      const errorMsg = e.response?.data?.message || e.response?.data?.error || e.message || 'Failed to trigger manual refresh';
      toast.error(errorMsg);
    }
  };

  // Reset scheduled state when switching to manual
  const handleRefreshTypeChange = (value: 'automatic' | 'manual') => {
    setShowRefreshChoice(value);
    if (value === 'manual') {
      setIsScheduled(false);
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
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg mt-2">
                      <p className="text-sm text-green-700 font-medium">Mail will be sent upon completion.</p>
                    </div>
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
        <div className="space-y-6">
          {/* PROGRESS STEPPER */}
          {zohoStep !== 'idle' && (
            <div className="bg-white rounded-xl p-6 border-2 border-slate-200 shadow-sm">
              <div className="flex items-center justify-center gap-6">
                
                {/* STEP 1 - Connect */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div
                      className={`h-11 w-11 flex items-center justify-center rounded-xl text-base font-bold shadow-md transition-all duration-300
                        ${zohoStep === 'processing'
                          ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/20'
                          : 'bg-blue-600 text-white ring-4 ring-blue-500/20'}`}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>

                  <div className="text-left">
                    <div className="font-semibold text-slate-800 text-base">
                      Zoho Connected
                    </div>
                    <div className="text-sm text-slate-500 font-medium">
                      Connection Established
                    </div>
                  </div>
                </div>

                {/* CONNECTOR LINE */}
                <div className={`h-1 w-16 rounded-full transition-all duration-500
                  ${zohoStep === 'processing' ? 'bg-blue-600' : 'bg-slate-200'}`} 
                />

                {/* STEP 2 - Process */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div
                      className={`h-11 w-11 flex items-center justify-center rounded-xl text-base font-bold shadow-md transition-all duration-300
                        ${zohoStep === 'processing'
                          ? 'bg-blue-600 text-white ring-4 ring-blue-500/20'
                          : 'bg-slate-100 text-slate-400 border-2 border-slate-200'}`}
                    >
                      {zohoStep === 'processing' ? (
                        <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      ) : (
                        <span>2</span>
                      )}
                    </div>
                  </div>

                  <div className="text-left">
                    <div className={`font-semibold text-base transition-colors
                      ${zohoStep === 'processing' ? 'text-slate-800' : 'text-slate-400'}`}>
                      Download & Processing
                    </div>
                    <div className={`text-sm font-medium transition-colors
                      ${zohoStep === 'processing' ? 'text-slate-500' : 'text-slate-400'}`}>
                      {zohoStep === 'processing' ? 'Syncing data... Mail will be sent shortly' : 'Pending'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BASIC INFO */}
          <div className="bg-white rounded-xl border-2 border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 px-5 py-4 border-b-2 border-slate-200">
              
            </div>
            
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Client ID */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Client ID
                  </label>
                  <input
                    type="text"
                    className={`w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200 font-medium text-sm
                      ${zohoConnected 
                        ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' 
                        : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none'}`}
                    placeholder="Enter Client ID"
                    value={client_id}
                    onChange={(e) => handleClientIdChange(e.target.value)}
                    disabled={zohoConnected}
                  />
                </div>

                {/* Upload By */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Upload By
                    <span className="text-slate-400 font-normal ml-1">(Email)</span>
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-200 bg-white text-slate-800 font-medium text-sm transition-all duration-200
                      hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none placeholder:text-slate-400"
                    placeholder="user@company.com"
                    value={zoho.uploadedBy}
                    onChange={(e) => setZoho({ ...zoho, uploadedBy: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CONNECTION DETAILS */}
          <div className="bg-white rounded-xl border-2 border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 px-5 py-4 border-b-2 border-slate-200">
              <h3 className="text-base font-bold text-slate-800">Connection Details</h3>

            </div>
            
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  className={`px-4 py-2.5 rounded-lg border-2 transition-all text-sm font-medium
                    ${!clientExists || zohoConnected 
                      ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' 
                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none'}`}
                  placeholder="Zoho Client ID" 
                  value={zoho.clientId} 
                  onChange={(e) => setZoho({...zoho, clientId: e.target.value})} 
                  disabled={!clientExists || zohoConnected}
                />
                
                <input 
                  className={`px-4 py-2.5 rounded-lg border-2 transition-all text-sm font-medium
                    ${!clientExists || zohoConnected 
                      ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' 
                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none'}`}
                  placeholder="Client Secret" 
                  type="password"
                  value={zoho.clientSecret} 
                  onChange={(e) => setZoho({...zoho, clientSecret: e.target.value})} 
                  disabled={!clientExists || zohoConnected} 
                />
                
                <input 
                  className={`px-4 py-2.5 rounded-lg border-2 transition-all text-sm font-medium
                    ${!clientExists || zohoConnected 
                      ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' 
                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none'}`}
                  placeholder="Org ID" 
                  value={zoho.orgId} 
                  onChange={(e) => setZoho({...zoho, orgId: e.target.value})} 
                  disabled={!clientExists || zohoConnected} 
                />
                
                <input 
                  className={`px-4 py-2.5 rounded-lg border-2 transition-all text-sm font-medium
                    ${!clientExists || zohoConnected 
                      ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' 
                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none'}`}
                  placeholder="Redirect URL" 
                  value={zoho.redirectUrl} 
                  onChange={(e) => setZoho({...zoho, redirectUrl: e.target.value})} 
                  disabled={!clientExists || zohoConnected} 
                />  
                
                <input 
                  className={`px-4 py-2.5 rounded-lg border-2 transition-all text-sm font-medium md:col-span-2
                    ${!clientExists || zohoConnected 
                      ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' 
                      : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none'}`}
                  placeholder="Refresh Token" 
                  type="password"
                  value={zoho.refreshToken} 
                  onChange={(e) => setZoho({...zoho, refreshToken: e.target.value})} 
                  disabled={!clientExists || zohoConnected} 
                />
              </div>
            </div>
          </div>

          {/* REFRESH SETTINGS */}
          {clientExists && (
          <div className="bg-white rounded-xl border-2 border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-slate-50 px-5 py-4 border-b-2 border-slate-200">
              <h3 className="text-base font-bold text-slate-800">Data Refresh Settings</h3>
              <p className="text-sm text-slate-500 mt-0.5">Configure how often data syncs</p>
            </div>
            
            <div className="p-5 space-y-4">
              {/* Refresh Type Selection */}
              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold text-slate-700">Refresh Type:</label>
                <select 
                  className="px-4 py-2.5 border-2 border-slate-200 rounded-lg text-sm font-medium text-slate-800 bg-white
                    hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all" 
                  value={showRefreshChoice || 'automatic'}
                  onChange={(e) => handleRefreshTypeChange(e.target.value as 'automatic' | 'manual')}
                >
                  <option value="automatic">Automatic</option>
                  <option value="manual">Manual</option>
                </select>
              </div>

              {/* Automatic Refresh Options */}
              {showRefreshChoice === 'automatic' && (
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-3">
                    <label className="text-sm font-semibold text-slate-700">Frequency:</label>
                    <select 
                      className="px-4 py-2.5 border-2 border-slate-200 rounded-lg text-sm font-medium text-slate-800 bg-white
                        hover:border-blue-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all" 
                      value={autoInterval} 
                      onChange={(e) => setAutoInterval(e.target.value as any)}
                      disabled={isScheduled}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                    
                    {isScheduled && (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Scheduled
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-3 pt-2">
                    <button 
                      onClick={scheduleAutomaticRefresh} 
                      disabled={isScheduled || isScheduling}
                      className={`px-5 py-2.5 rounded-lg font-semibold text-sm shadow-sm transition-all duration-200
                        ${isScheduled || isScheduling
                          ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-md'}`}
                    >
                      {isScheduling ? (
                        <span className="flex items-center gap-2">
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Scheduling...
                        </span>
                      ) : isScheduled ? (
                        'Already Scheduled'
                      ) : (
                        'Schedule Automatic Refresh'
                      )}
                    </button>
                    
                    <button 
                      onClick={manualRefresh} 
                      disabled={!isScheduled}
                      className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200
                        ${!isScheduled
                          ? 'border-2 border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                          : 'border-2 border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
                    >
                      Refresh Now
                    </button>
                  </div>

                  {!isScheduled && (
                    <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                      <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-sm text-blue-900 font-medium">
                        Schedule automatic refresh first to enable manual refresh option.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Manual Refresh Option */}
              {showRefreshChoice === 'manual' && (
                <div className="pt-2">
                  <button 
                    onClick={manualRefresh} 
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm shadow-sm transition-all duration-200 hover:shadow-md"
                  >
                    Refresh Now
                  </button>
                </div>
              )}
            </div>
          </div>
          )}
        </div>
      )}

      {/* Dialogs */}
      <SuccessDialog 
        isOpen={successDialog.isOpen}
        onClose={() => setSuccessDialog({ isOpen: false, message: '' })}
        message={successDialog.message}
      />
      
      <WarningDialog 
        isOpen={warningDialog.isOpen}
        onClose={() => setWarningDialog({ isOpen: false, message: '' })}
        message={warningDialog.message}
      />
    </div>
  );
}
