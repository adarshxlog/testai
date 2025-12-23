import { useEffect, useMemo, useState } from 'react';
import { Upload as UploadIcon } from 'lucide-react';
import { uploadTally, confirmTallyInventory, zohoConnect, zohoExtract, zohoSchedule } from '@/services/integrations.api';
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
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventoryApplies, setInventoryApplies] = useState<boolean | null>(null);
  const [closingStockMonthly, setClosingStockMonthly] = useState<boolean | null>(null);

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
  const [zoho, setZoho] = useState({ clientId: '', clientSecret: '', orgId: '', refreshToken: '',redirectUrl: '', });
  const [zohoConnected, setZohoConnected] = useState(false);
  const [showRefreshChoice, setShowRefreshChoice] = useState<null | 'automatic' | 'manual'>(null);
  const [autoInterval, setAutoInterval] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  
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
    try {
        setUploading(true);
        
        
        const config: any = {
            client_id,
            software_type: "tally",
            details: {
                period_in_years: duration === '2year' ? 2 : 1,
                single_tally: duration === '1year' ? true : sameTally,
                
                
                zip_files: {
                    current_year: files[0].name, 
                    previous_year: (duration === '2year' && !sameTally) ? file2!.name : undefined, 
                },
                
                credentials: {
                    current_year: {
                        username: username,
                        password: password,
                        company: company,
                        tally: {
                            release: tallyInfo1.release,
                            version: tallyInfo1.version,
                            others: tallyInfo1.release === 'Others', 
                        },
                    },
                },
              
            },
        };

        
        if (duration === '2year' && !sameTally) {
            config.details.credentials.previous_year = {
                username: username,
                password: password,
                company: company,
                tally: {
                    release: tallyInfo2.release,
                    version: tallyInfo2.version,
                    others: tallyInfo2.release === 'Others', 
                },
            };
        }
        
       
        const res = await uploadTally({ 
            config: config, 
            files: [...files, ...(duration === '2year' && !sameTally && file2 ? [file2!] : [])] 
        }); 
        
        setUploadId(res.uploadId);
        setShowInventoryModal(true);
        toast.success(res.message || 'Upload received');
    } catch (e: any) {
        toast.error(e?.response?.data?.message || 'Upload failed');
    } finally {
        setUploading(false);
    }
};

  const confirmInventory = async (applies: boolean, monthly?: boolean) => {
    if (!uploadId) return;
    try {
       const res = await confirmTallyInventory({ 
                uploadId, 
                inventory_module_is_valid: applies, 
                closing_stock_entries_included: monthly
            });
      toast.success(res.message || 'Queued for processing');
      setShowInventoryModal(false);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to record inventory preference');
    }
  };

  const connectZoho = async () => {
    
        // Log the credentials but bypass the API call
        console.log("SIMULATING ZOHO CONNECTION SUCCESS with:", zoho);
        
     
        await new Promise(resolve => setTimeout(resolve, 800)); 

        setZohoConnected(true);
        toast.success(' Connected successfully!');
        
        setShowRefreshChoice('automatic');
        if (zoho.clientId === 'error') { // Optional: Create a fail condition for testing
        toast.error('Simulated: Connection Failed (Invalid ID)');
        setZohoConnected(false);
        setShowRefreshChoice(null);
        return;
    }
    
    setZohoConnected(true);
    setShowRefreshChoice('automatic');
    
    
    // try {
    //   const res = await zohoConnect(zoho);
    //   toast.success(res.message || 'Connected');
    //   setZohoConnected(true);
    //   setShowRefreshChoice('automatic'); 
    // } catch (e: any) {
    //   toast.error(e?.response?.data?.message || 'Connection Failed. Please enter the correct credentials');
    //   setZohoConnected(false);
    //   setShowRefreshChoice(null);
    // }
  };

  const extractZoho = async () => {
    try {
      toast.success('Extraction triggered');
      setShowRefreshChoice('automatic');
    } catch (e: any) {
      toast.error('Failed to trigger extraction');
    }
  };

  const scheduleAutomatic = async () => {

    try {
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
                    type: 'auto' as const, 
                    // frequency is only sent for 'auto', otherwise omitted/undefined/null
                    frequency: autoInterval,
                },
            },
        };
      // await zohoSchedule(configPayload); 
      console.log("SIMULATING ZOHO SCHEDULING SUCCESS with interval:", autoInterval);
      await new Promise(resolve => setTimeout(resolve, 500)); 
      
      // FIX: Ensure success toast is displayed
      toast.success(`Simulated: Automatic refresh scheduled (${autoInterval})`);

    } catch (e: any) {
      toast.error('Simulated error path: Failed to schedule');
    }
    // try {
      
    //   await zohoSchedule({ 
    //     mode: 'automatic', 
    //     interval: autoInterval,
        
    //     scheduledDate: null, 
    //     scheduledTime: null 
    //   });
    //   toast.success('Automatic refresh scheduled (Default Time)');
    // } catch {
    //   toast.error('Failed to schedule');
    // }
 };


  const manualRefresh = async () => {
    if (!canManualRefresh()) {
      toast.info('Manual refresh limit reached (2/day)');
      return;
    }
    try {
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
                    type: 'manual' as const, 
                    frequency: undefined, // Or null, depending on backend preference for missing data
                },
            },
        };

        // Send the payload to zohoExtract (assuming zohoExtract takes the config)
        await zohoExtract(configPayload); 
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
          <div className="mb-4">
            <input placeholder="Client ID" className="p-2 border rounded w-full" value={client_id} onChange={(e)=>setClientId(e.target.value)} />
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
          <div className=" space-y-3">
                        <input placeholder="Username " className="p-2 border rounded w-full" value={username} onChange={(e) => setUsername(e.target.value)} />
                        <input placeholder="Password " type="password" className="p-2 border rounded w-full" value={password} onChange={(e) => setPassword(e.target.value)} />
                        <input placeholder="Company" className="p-2 border rounded w-full" value={company} onChange={(e) => setCompany(e.target.value)} />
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

          <button onClick={submitTally} disabled={uploading || !files.length || (duration==='2year' && !sameTally && !file2)} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60">
            {uploading ? 'Uploading...' : 'Upload'}
          </button>

                    {showInventoryModal && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <div className="bg-white rounded p-6 w-full max-w-md">
                                {inventoryApplies === null ? (
                                    <>
                                        <div className="text-lg font-semibold mb-4">Does stock / inventory module apply for the uploaded company tally?</div>
                                        <div className="flex gap-3">
                                            <button onClick={()=>{setInventoryApplies(false); confirmInventory(false, null);}} className="px-4 py-2 border rounded">No</button>
                                            <button onClick={()=> setInventoryApplies(true)} className="px-4 py-2 bg-blue-600 text-white rounded">Yes</button>
                                        </div>
                                    </>
                                ) : inventoryApplies === true && closingStockMonthly === null ? (
                                    <>
                                        <div className="text-lg font-semibold mb-4">Closing stock balance updated by month ends?</div>
                                        <div className="flex gap-3">
                                            <button onClick={()=>{ setClosingStockMonthly(false); confirmInventory(true, false); }} className="px-4 py-2 border rounded">No</button>
                                            <button onClick={()=>{ setClosingStockMonthly(true); confirmInventory(true, true); }} className="px-4 py-2 bg-blue-600 text-white rounded">Yes</button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-green-700">We would Process the Data and give you an email when completed.</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

      {provider === 'zoho' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input className="p-2 border rounded" placeholder="Client id" value={zoho.clientId} onChange={(e)=>setZoho({...zoho, clientId: e.target.value})} disabled={zohoConnected}/>
            <input className="p-2 border rounded" placeholder="Client secret" value={zoho.clientSecret} onChange={(e)=>setZoho({...zoho, clientSecret: e.target.value})} disabled={zohoConnected} />
            <input className="p-2 border rounded" placeholder="Org id" value={zoho.orgId} onChange={(e)=>setZoho({...zoho, orgId: e.target.value})} disabled={zohoConnected} />
            <input className="p-2 border rounded" placeholder="Redirect url" value={zoho.redirectUrl} onChange={(e)=>setZoho({...zoho, redirectUrl: e.target.value})} disabled={zohoConnected} />  
            <input className="p-2 border rounded" placeholder="Refresh token" value={zoho.refreshToken} onChange={(e)=>setZoho({...zoho, refreshToken: e.target.value})} disabled={zohoConnected} />
          </div>
          <div className="flex gap-3">
            {!zohoConnected && ( 
                <button onClick={connectZoho} className="px-4 py-2 bg-blue-600 text-white rounded">Connect</button>
            )}
          </div>

          {zohoConnected &&  (
            <div className="border rounded p-4 space-y-3">
                <div className="font-medium mb-2 flex items-center">
                    Does the client want automatic refresh or Manual refresh?
                    {/* Automatic/Manual Dropdown */}
                    <select 
                        className="p-2 border rounded ml-3" 
                        value={showRefreshChoice || 'automatic'}
                        onChange={(e) => setShowRefreshChoice(e.target.value as 'automatic' | 'manual')}
                    >
                        <option value="automatic">Automatic</option>
                        <option value="manual">Manual</option>
                    </select>
                </div>

              {showRefreshChoice === 'automatic' && (
                    <div className="space-y-3">
                        <div className="flex items-center">
                            <label className="mr-3 font-medium">Refresh Interval:</label>
                            <select className="p-2 border rounded" value={autoInterval} onChange={(e)=>setAutoInterval(e.target.value as any)}>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                        <div className="flex gap-3">
                            
                           <button onClick={scheduleAutomatic} className="px-4 py-2 bg-blue-600 text-white rounded"> Schedule Automatic Refresh </button>
                            <button onClick={manualRefresh} className="px-4 py-2 border rounded"> refresh now </button>
                        </div>
                    </div>
                )}

              {showRefreshChoice==='manual' && (
                <div className="space-y-3">
                  <button onClick={manualRefresh} className="px-4 py-2 border rounded">Refresh Now</button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

