import { useEffect, useMemo, useState } from 'react';
import { Upload as UploadIcon } from 'lucide-react';
import { uploadTally, confirmTallyInventory, zohoConnect, zohoExtract, zohoSchedule } from '@/services/integrations.api';
import { toast } from 'react-toastify';

type Provider = 'tally' | 'zoho';

const TALLY_VERSIONS = ['Tally ERP 9', 'TallyPrime 1.x', 'TallyPrime 2.x'];

export default function UploadPage() {
  const [provider, setProvider] = useState<Provider>('tally');

  // Tally state
  const [duration, setDuration] = useState<'1year' | '2year'>('1year');
  const [sameTally, setSameTally] = useState<boolean>(true);
  const [files, setFiles] = useState<File[]>([]);
  const [file2, setFile2] = useState<File | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [version, setVersion] = useState(TALLY_VERSIONS[0]);
  const [username2, setUsername2] = useState('');
  const [password2, setPassword2] = useState('');
  const [version2, setVersion2] = useState(TALLY_VERSIONS[0]);
  const [company, setCompany] = useState('');
  const [company2, setCompany2] = useState('');
  const [client_id, setClientId] = useState('');

  const [uploading, setUploading] = useState(false);
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventoryApplies, setInventoryApplies] = useState<boolean | null>(null);
  const [closingStockMonthly, setClosingStockMonthly] = useState<boolean | null>(null);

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
    try {
      setUploading(true);
      const payload: any = {
        files: [...files, ...(duration === '2year' && !sameTally && file2 ? [file2] : [])],
        duration,
        sameTally,
        username,
        password,
        version,
        company,
        client_id
      };
      if (duration === '2year' && !sameTally) {
        payload.username2 = username2;
        payload.password2 = password2;
        payload.version2 = version2;
        payload.company2 = company2;
      }
      const res = await uploadTally(payload);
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
      const res = await confirmTallyInventory({ uploadId, applies, closingStockMonthly: monthly });
      toast.success(res.message || 'Queued for processing');
      setShowInventoryModal(false);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to record inventory preference');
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
          <div className="mb-4">
            <input placeholder="Client ID" className="p-2 border rounded w-full" value={client_id} onChange={(e)=>setClientId(e.target.value)} />
          </div>
          <div className="space-x-6">
            <label className="mr-2 font-medium">Duration:</label>
            <label className="mr-4"><input type="radio" checked={duration==='1year'} onChange={() => setDuration('1year')} /> 1 Year</label>
            <label><input type="radio" checked={duration==='2year'} onChange={() => setDuration('2year')} /> 2 Years</label>
          </div>

          {duration === '2year' && (
            <div className="space-x-6">
              <label className="mr-2 font-medium">Tally:</label>
              <label className="mr-4"><input type="radio" checked={sameTally} onChange={() => setSameTally(true)} /> Same Tally</label>
              <label><input type="radio" checked={!sameTally} onChange={() => setSameTally(false)} /> Different Tally</label>
            </div>
          )}

          {/* Single or first file */}
          <div className="border rounded p-4">
            <div className="font-medium mb-2">{duration==='2year' && !sameTally ? 'Year 1' : 'Upload File'} (.zip)</div>
            <div onDrop={(e)=>handleDrop(e)} onDragOver={(e)=>e.preventDefault()} className="p-6 border-2 border-dashed rounded text-center cursor-pointer bg-gray-50">
              <input type="file" accept=".zip" className="hidden" id="file1" onChange={(e)=>handleFilePick(e)} />
              <label htmlFor="file1" className="block">
                <UploadIcon className="inline mr-2" size={18} />
                {files[0]?.name || 'Click or drag .zip file here'}
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <input placeholder="Username" className="p-2 border rounded" value={username} onChange={(e)=>setUsername(e.target.value)} />
              <input placeholder="Password" type="password" className="p-2 border rounded" value={password} onChange={(e)=>setPassword(e.target.value)} />
              <input placeholder="Company" className="p-2 border rounded" value={company} onChange={(e)=>setCompany(e.target.value)} />
              <select className="p-2 border rounded" value={version} onChange={(e)=>setVersion(e.target.value)}>
                {TALLY_VERSIONS.map(v=> <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>

          {duration==='2year' && !sameTally && (
            <div className="border rounded p-4">
              <div className="font-medium mb-2">Year 2 (.zip)</div>
              <div onDrop={(e)=>handleDrop(e, true)} onDragOver={(e)=>e.preventDefault()} className="p-6 border-2 border-dashed rounded text-center cursor-pointer bg-gray-50">
                <input type="file" accept=".zip" className="hidden" id="file2" onChange={(e)=>handleFilePick(e, true)} />
                <label htmlFor="file2" className="block">
                  <UploadIcon className="inline mr-2" size={18} />
                  {file2?.name || 'Click or drag .zip file here'}
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <input placeholder="Username" className="p-2 border rounded" value={username2} onChange={(e)=>setUsername2(e.target.value)} />
                <input placeholder="Password" type="password" className="p-2 border rounded" value={password2} onChange={(e)=>setPassword2(e.target.value)} />
                <input placeholder="Company" className="p-2 border rounded" value={company2} onChange={(e)=>setCompany2(e.target.value)} />
                <select className="p-2 border rounded" value={version2} onChange={(e)=>setVersion2(e.target.value)}>
                  {TALLY_VERSIONS.map(v=> <option key={v} value={v}>{v}</option>)}
                </select>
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
                      <button onClick={()=>{setInventoryApplies(false); confirmInventory(false);}} className="px-4 py-2 border rounded">No</button>
                      <button onClick={()=> setInventoryApplies(true)} className="px-4 py-2 bg-blue-600 text-white rounded">Yes</button>
                    </div>
                  </>
                ) : inventoryApplies === true && closingStockMonthly === null ? (
                  <>
                    <div className="text-lg font-semibold mb-4">Closing stock balance updated by month ends?</div>
                    <div className="flex gap-3">
                      <button onClick={()=>{ setClosingStockMonthly(false); toast.info('Please confirm details with project team.'); }} className="px-4 py-2 border rounded">No</button>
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

