import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, Refrigerator, Camera, ChefHat, User, Plus, Check, 
  AlertCircle, Clock, ChevronRight, Search, ScanLine, 
  Sparkles, Utensils, Receipt, Apple, X, Edit2, Trash2, ArrowRight,
  Crown, Settings as SettingsIcon, LogOut, MessageCircle, CreditCard, ShieldCheck, CheckCircle2
} from 'lucide-react';

const TODAY = new Date('2026-06-04');

// --- 初始模擬庫存 ---
const initialInventory = [
  { id: 1, name: '鮮奶', category: '乳製品', location: '冷藏', expiryDate: '2026-06-06', quantity: '1瓶' },
  { id: 2, name: '雞胸肉', category: '肉類', location: '冷藏', expiryDate: '2026-06-05', quantity: '2片' },
  { id: 3, name: '雞蛋', category: '蛋類', location: '冷藏', expiryDate: '2026-06-15', quantity: '8顆' },
  { id: 4, name: '青江菜', category: '蔬菜', location: '冷藏', expiryDate: '2026-06-02', quantity: '1把' }, // 已過期
  { id: 5, name: '義大利麵', category: '乾貨', location: '常溫', expiryDate: '2027-01-01', quantity: '半包' }
];

export default function App() {
  const [currentTab, setCurrentTab] = useState('home');
  const [inventory, setInventory] = useState(initialInventory);
  
  // --- 掃描功能狀態 ---
  const [scanMode, setScanMode] = useState('receipt'); // 'receipt' 或 'food'
  const [scanState, setScanState] = useState('idle'); // 'idle', 'scanning', 'processing', 'confirm'
  const [scanProgressText, setScanProgressText] = useState('');
  const [scannedItems, setScannedItems] = useState([]);

  // --- 食譜功能狀態 ---
  const [aiThinking, setAiThinking] = useState(false);
  const [suggestedRecipes, setSuggestedRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  // --- 真實相機狀態 ---
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState('');

  // --- 用戶與付費狀態 ---
  const [showPayment, setShowPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('idle'); // 'idle', 'processing', 'success'
  
  // 啟動與關閉相機
  useEffect(() => {
    if (currentTab === 'scan' && scanState === 'idle' && !capturedImage) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [currentTab, scanState, capturedImage]);

  const startCamera = async () => {
    setCameraError('');
    try {
      // 請求開啟後置鏡頭
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("相機存取失敗:", err);
      setCameraError('無法存取相機。沒關係，你可以點擊下方按鈕直接上傳照片！');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  // 計算效期狀態 (紅黃綠燈)
  const getStatus = (expiryDate) => {
    const expDate = new Date(expiryDate);
    const diffDays = Math.ceil((expDate - TODAY) / (1000 * 60 * 60 * 24)); 
    if (diffDays < 0) return { label: '已過期', color: 'bg-red-100 text-red-700 border-red-200', icon: AlertCircle, urgent: true };
    if (diffDays <= 3) return { label: `${diffDays}天後過期`, color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Clock, urgent: true };
    return { label: `尚有${diffDays}天`, color: 'bg-green-100 text-green-700 border-green-200', icon: Check, urgent: false };
  };

  const handleUseItem = (id) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  // 🚀 真實拍照與辨識模擬
  const takePhoto = () => {
    // 如果有影片串流，代表相機正常運作
    if (videoRef.current && videoRef.current.srcObject) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      // 將影片目前的畫面畫到 Canvas 上
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      // 將 Canvas 轉為 Base64 圖片 URL
      const imageUrl = canvas.toDataURL('image/jpeg');
      setCapturedImage(imageUrl);
      startAIProcessing();
    } else {
      // 如果相機沒有畫面(可能拒絕權限或設備不支援)，觸發降級的上傳檔案功能
      fileInputRef.current?.click();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCapturedImage(event.target.result);
        startAIProcessing();
      };
      reader.readAsDataURL(file);
    }
  };

  const startAIProcessing = () => {
    setScanState('scanning');
    
    // 模擬 AI 處理流程的多階段回饋
    setTimeout(() => {
      setScanState('processing');
      setScanProgressText(scanMode === 'receipt' ? '正在擷取收據文字...' : '正在進行圖像邊緣特徵辨識...');
      
      setTimeout(() => {
        setScanProgressText('AI 分析品項與數量中...');
        
        setTimeout(() => {
          setScanProgressText('正在匹配資料庫估算保存期限...');
          
          setTimeout(() => {
            // 模擬辨識結果
            const results = scanMode === 'receipt' ? [
              { id: Date.now(), name: '梅花豬肉片', category: '肉類', location: '冷藏', expiryDate: '2026-06-08', quantity: '1盒' },
              { id: Date.now()+1, name: '高麗菜', category: '蔬菜', location: '冷藏', expiryDate: '2026-06-11', quantity: '半顆' },
              { id: Date.now()+2, name: '中華豆腐', category: '其他', location: '冷藏', expiryDate: '2026-06-14', quantity: '1盒' }
            ] : [
              { id: Date.now(), name: '牛番茄', category: '蔬菜', location: '冷藏', expiryDate: '2026-06-09', quantity: '3顆' },
              { id: Date.now()+1, name: '洋蔥', category: '蔬菜', location: '常溫', expiryDate: '2026-07-01', quantity: '2顆' }
            ];
            
            setScannedItems(results);
            setScanState('confirm');
          }, 1200);
        }, 1200);
      }, 1200);
    }, 2000);
  };

  const updateScannedItem = (id, field, value) => {
    setScannedItems(scannedItems.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeScannedItem = (id) => {
    setScannedItems(scannedItems.filter(item => item.id !== id));
  };

  const confirmAndAddToFridge = () => {
    setInventory([...inventory, ...scannedItems]);
    setScanState('idle');
    setScannedItems([]);
    setCapturedImage(null);
    setCurrentTab('fridge');
  };

  // 模擬生成食譜
  const generateRecipes = () => {
    setAiThinking(true);
    setTimeout(() => {
      setAiThinking(false);
      setSuggestedRecipes([
        {
          id: 1,
          name: '奶香嫩煎雞胸義大利麵',
          match: 95,
          ingredients: ['鮮奶', '雞胸肉', '義大利麵'],
          time: '20分鐘',
          difficulty: '簡單',
          steps: ['將雞胸肉切塊，用少許鹽巴醃製。', '滾水下義大利麵煮約 8 分鐘。', '熱鍋將雞胸肉煎至表面金黃。', '倒入鮮奶與煮好的義大利麵，小火收汁即完成。']
        },
        {
          id: 2,
          name: '滑蛋嫩雞胸丼飯',
          match: 88,
          ingredients: ['雞胸肉', '雞蛋'],
          time: '15分鐘',
          difficulty: '簡單',
          steps: ['雞胸肉切小塊，稍微煎熟。', '兩顆雞蛋打散，倒入鍋中。', '在蛋液半熟時關火，利用餘溫悶熟。', '蓋在白飯上即可享用。']
        }
      ]);
    }, 2000);
  };

  // 模擬付款流程
  const handleUpgrade = () => {
    setShowPayment(true);
    setPaymentStatus('processing');
    setTimeout(() => {
      setPaymentStatus('success');
    }, 2000);
  };

  // --- 渲染組件 ---

  const renderHome = () => {
    const urgentItems = inventory.filter(item => getStatus(item.expiryDate).urgent);
    
    return (
      <div className="p-5 pb-24 space-y-6 animate-in fade-in duration-500">
        <header className="flex justify-between items-center mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">早安！</h1>
            <p className="text-gray-500 text-sm mt-1">我是你的 Fridge Chef 冰箱管家 👨‍🍳</p>
          </div>
          <div className="h-12 w-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex items-center justify-center text-orange-600 shadow-sm border border-orange-100">
            <ChefHat size={26} />
          </div>
        </header>

        {/* 企劃書核心：主動提醒即期品 */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-orange-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 opacity-50"></div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="bg-orange-500 p-2.5 rounded-2xl text-white shadow-md">
              <Sparkles size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-lg">管家即時提醒</h3>
              <p className="text-gray-600 mt-1.5 text-sm leading-relaxed">
                你有 <span className="font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">{urgentItems.length} 項</span> 食材即將過期或已過期！<br/>
                鮮奶還有 2 天過期，今晚幫你搭配雞胸肉煮掉嗎？
              </p>
              <button 
                onClick={() => setCurrentTab('recipes')}
                className="mt-4 bg-gray-900 text-white font-semibold px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 hover:bg-gray-800 transition-all shadow-md active:scale-95"
              >
                馬上看食譜 <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <h3 className="font-bold text-gray-800 mb-3 mt-8">快捷功能</h3>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => setCurrentTab('scan')} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-3 active:scale-95 transition-transform">
            <div className="bg-blue-50 p-4 rounded-full text-blue-500"><ScanLine size={28} /></div>
            <span className="font-bold text-gray-700 text-sm">智慧建檔</span>
          </button>
          <button onClick={() => setCurrentTab('fridge')} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-3 active:scale-95 transition-transform">
            <div className="bg-emerald-50 p-4 rounded-full text-emerald-500"><Refrigerator size={28} /></div>
            <span className="font-bold text-gray-700 text-sm">查看庫存</span>
          </button>
        </div>
      </div>
    );
  };

  const renderFridge = () => (
    <div className="p-5 pb-24 h-full flex flex-col animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">虛擬冰箱</h2>
        <button className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full"><Search size={20} /></button>
      </div>
      
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
        {['全部', '冷藏', '冷凍', '乾貨'].map((cat, i) => (
          <button key={i} className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${i === 0 ? 'bg-gray-800 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'}`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        {inventory.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate)).map(item => {
          const status = getStatus(item.expiryDate);
          const StatusIcon = status.icon;
          return (
            <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${status.color} bg-opacity-20`}>
                  <StatusIcon size={24} className="opacity-80" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-lg">{item.name}</h4>
                  <p className="text-xs text-gray-400 mt-0.5 font-medium">{item.quantity} · {item.category} · {item.location}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-md border font-bold ${status.color}`}>
                  {status.label}
                </span>
                <button 
                  onClick={() => handleUseItem(item.id)}
                  className="text-xs text-gray-400 font-bold hover:text-orange-500 flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md transition-colors"
                >
                  <Check size={14} /> 標記已用
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // 📸 強化版：拍照與智慧建檔介面
  const renderCamera = () => {
    if (scanState === 'confirm') {
      return (
        <div className="h-full flex flex-col bg-gray-50 animate-in slide-in-from-bottom-4 duration-300 relative z-50">
          <div className="bg-white px-5 pt-6 pb-4 shadow-sm border-b border-gray-100 sticky top-0 z-10 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Check size={24} className="text-emerald-500" /> 辨識完成
            </h2>
            <button onClick={() => { setScanState('idle'); setCapturedImage(null); }} className="text-gray-400 hover:text-gray-600 bg-gray-100 p-2 rounded-full"><X size={20}/></button>
          </div>
          
          <div className="p-5 flex-1 overflow-y-auto pb-32">
            {/* 顯示剛剛實際拍下來的照片 */}
            {capturedImage && (
              <div className="mb-6 flex justify-center">
                <img src={capturedImage} alt="Captured" className="h-32 object-contain rounded-xl shadow-sm border border-gray-200 bg-white p-1" />
              </div>
            )}
            
            <p className="text-sm text-gray-500 mb-4 flex items-center gap-1.5 font-medium">
              <Sparkles size={16} className="text-orange-400"/> AI 成功辨識出 {scannedItems.length} 項食材。您可以在加入冰箱前微調資訊。
            </p>
            
            <div className="space-y-4">
              {scannedItems.map(item => (
                <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 relative">
                  <button onClick={() => removeScannedItem(item.id)} className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                  <div className="space-y-3 pr-6">
                    <div>
                      <label className="text-xs font-bold text-gray-400 ml-1">品項名稱</label>
                      <div className="flex items-center bg-gray-50 rounded-xl px-3 py-2 mt-1 border border-gray-100 focus-within:border-orange-300 transition-colors">
                        <Edit2 size={14} className="text-gray-400 mr-2" />
                        <input type="text" value={item.name} onChange={(e) => updateScannedItem(item.id, 'name', e.target.value)} className="bg-transparent w-full font-bold text-gray-800 text-sm focus:outline-none" />
                      </div>
                    </div>
                    <div className="flex gap-3">
                       <div className="flex-1">
                        <label className="text-xs font-bold text-gray-400 ml-1">數量</label>
                        <input type="text" value={item.quantity} onChange={(e) => updateScannedItem(item.id, 'quantity', e.target.value)} className="bg-gray-50 rounded-xl px-3 py-2 mt-1 border border-gray-100 w-full text-sm font-medium focus:outline-none focus:border-orange-300" />
                       </div>
                       <div className="flex-1">
                        <label className="text-xs font-bold text-gray-400 ml-1">AI 預估效期</label>
                        <input type="date" value={item.expiryDate} onChange={(e) => updateScannedItem(item.id, 'expiryDate', e.target.value)} className="bg-orange-50 text-orange-700 rounded-xl px-3 py-2 mt-1 border border-orange-100 w-full text-sm font-bold focus:outline-none" />
                       </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-5 border-t border-gray-100 absolute bottom-0 w-full pb-safe z-10 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)]">
            <button 
              onClick={confirmAndAddToFridge}
              className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-gray-800 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Refrigerator size={22} /> 確認無誤，一鍵入庫
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full bg-black relative flex flex-col overflow-hidden animate-in fade-in duration-300 z-50">
        {/* 隱藏的 Canvas 用於擷取影像，隱藏的 input 用於權限遭拒的降級上傳 */}
        <canvas ref={canvasRef} className="hidden"></canvas>
        <input type="file" accept="image/*" capture="environment" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

        {/* 頂部控制列 */}
        <div className="absolute top-0 w-full p-6 flex justify-between items-center z-20 text-white">
           <button onClick={() => { setCurrentTab('home'); setCapturedImage(null); }} className="bg-black/40 p-3 rounded-full backdrop-blur-md">
             <X size={24} />
           </button>
           <div className="bg-black/40 px-4 py-2 rounded-full backdrop-blur-md text-sm font-bold flex items-center gap-2">
             <Sparkles size={16} className="text-orange-400" /> AI 智慧辨識
           </div>
           <div className="w-12"></div>
        </div>

        {/* 真實相機畫面或拍攝後的預覽 */}
        <div className="absolute inset-0 z-0 bg-black">
          {capturedImage ? (
            <img src={capturedImage} alt="Captured" className="w-full h-full object-cover opacity-80" />
          ) : (
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
          )}
        </div>

        {/* 取景框與掃描動畫 */}
        <div className="flex-1 relative flex items-center justify-center z-10">
          {cameraError && !capturedImage && (
            <div className="absolute top-10 bg-red-500/90 text-white px-4 py-2 rounded-xl text-sm text-center max-w-[80%] backdrop-blur-sm z-30 shadow-lg animate-in fade-in slide-in-from-top-2">
              {cameraError}
            </div>
          )}

          <div className="w-[80%] aspect-[3/4] relative">
             {/* 四個角落的瞄準框 */}
             <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-white/80 rounded-tl-3xl"></div>
             <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-white/80 rounded-tr-3xl"></div>
             <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-white/80 rounded-bl-3xl"></div>
             <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-white/80 rounded-br-3xl"></div>
             
             {/* 雷射掃描線 (僅掃描中顯示) */}
             {(scanState === 'scanning' || scanState === 'processing') && (
                <div className="absolute top-0 left-0 w-full h-1 bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,1)] animate-[scan_2s_ease-in-out_infinite]"></div>
             )}
             
             {/* 提示文字 */}
             <div className="absolute inset-0 flex flex-col items-center justify-center text-white/90">
                {scanState === 'idle' ? (
                  <p className="font-medium text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">請將{scanMode === 'receipt' ? '收據' : '食材'}對準框內</p>
                ) : (
                  <div className="bg-black/60 px-6 py-4 rounded-2xl backdrop-blur-md flex flex-col items-center gap-3">
                    <div className="animate-spin text-orange-400"><ScanLine size={32} /></div>
                    <p className="font-bold text-sm tracking-wide text-white">{scanProgressText}</p>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* 底部控制面板 */}
        <div className="bg-gradient-to-t from-black via-black/80 to-transparent pt-12 pb-32 p-8 z-20 flex flex-col items-center relative">
          
          {/* 模式切換 */}
          <div className="flex gap-4 mb-8">
             <button 
               onClick={() => scanState === 'idle' && setScanMode('receipt')}
               className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all ${scanMode === 'receipt' ? 'bg-white text-black' : 'text-white/80 hover:bg-white/20'}`}
             >
               <Receipt size={18} /> 掃描收據
             </button>
             <button 
               onClick={() => scanState === 'idle' && setScanMode('food')}
               className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all ${scanMode === 'food' ? 'bg-white text-black' : 'text-white/80 hover:bg-white/20'}`}
             >
               <Apple size={18} /> 拍攝實體食材
             </button>
          </div>

          {/* 拍照按鈕 */}
          <button 
            onClick={takePhoto}
            disabled={scanState !== 'idle'}
            className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${scanState === 'idle' ? 'border-white bg-white/20 active:scale-90 hover:bg-white/30' : 'border-gray-600 bg-transparent opacity-50'}`}
          >
             <div className={`w-16 h-16 rounded-full ${scanState === 'idle' ? 'bg-white' : 'bg-gray-600'}`}></div>
          </button>
        </div>

        {/* 自定義動畫 */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes scan {
            0% { top: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
          }
        `}} />
      </div>
    );
  };

  // 🍳 企劃書核心：反向食譜決策
  const renderRecipes = () => {
    if (selectedRecipe) {
        return (
          <div className="bg-white h-full overflow-y-auto animate-in slide-in-from-right-8 duration-300 pb-24 z-10 relative">
            <div className="h-56 bg-gradient-to-br from-orange-100 to-orange-200 relative flex flex-col items-center justify-center">
              <button onClick={() => setSelectedRecipe(null)} className="absolute top-6 left-5 bg-white/80 p-2.5 rounded-full backdrop-blur-sm shadow-sm">
                <ChevronRight size={24} className="rotate-180 text-gray-800" />
              </button>
              <Utensils size={72} className="text-orange-400 opacity-60 drop-shadow-sm" />
            </div>
            
            <div className="px-6 py-8 -mt-8 bg-white rounded-t-[32px] relative shadow-[0_-10px_20px_rgba(0,0,0,0.03)]">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-800 leading-tight w-2/3">{selectedRecipe.name}</h2>
                <div className="flex flex-col items-end gap-1">
                  <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-lg text-xs font-extrabold shadow-sm border border-orange-200">
                    食材匹配度 {selectedRecipe.match}%
                  </span>
                  <span className="text-xs text-gray-400 font-bold flex items-center gap-1"><Clock size={12}/> {selectedRecipe.time}</span>
                </div>
              </div>
              
              <h3 className="font-bold text-gray-800 mb-3 text-lg flex items-center gap-2"><Check size={18} className="text-emerald-500"/> 消耗現有食材</h3>
              <div className="flex flex-wrap gap-2 mb-8">
                {selectedRecipe.ingredients.map((ing, i) => (
                  <span key={i} className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl text-sm font-bold border border-emerald-100 shadow-sm">{ing}</span>
                ))}
              </div>

              <h3 className="font-bold text-gray-800 mb-4 text-lg">料理步驟</h3>
              <div className="space-y-6">
                {selectedRecipe.steps.map((step, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-md">
                      {i + 1}
                    </div>
                    <p className="text-gray-700 leading-relaxed font-medium pt-1">{step}</p>
                  </div>
                ))}
              </div>

              <button className="w-full mt-10 bg-orange-500 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-orange-600 active:scale-95 transition-all flex items-center justify-center gap-2">
                 <ChefHat size={22} /> 開始語音導航料理
              </button>
            </div>
          </div>
        );
      }
  
    return (
      <div className="p-5 pb-24 h-full flex flex-col animate-in fade-in duration-300">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">食譜推薦</h2>
        <p className="text-gray-500 text-sm mb-6 font-medium">根據冰箱剩料，為您演算最適合的晚餐解答。</p>
        
        {!aiThinking && suggestedRecipes.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center -mt-10">
             <div className="bg-orange-50 w-28 h-28 rounded-full flex items-center justify-center text-orange-400 mb-6 shadow-inner relative">
               <Sparkles size={48} className="relative z-10" />
               <div className="absolute inset-0 bg-orange-200/20 rounded-full animate-ping"></div>
             </div>
             <p className="text-gray-800 font-bold text-lg mb-2">解決你的決策疲勞</p>
             <p className="text-sm text-gray-400 mb-8 font-medium">目前偵測到 {inventory.length} 項可用食材</p>
             <button 
               onClick={generateRecipes}
               className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold shadow-xl hover:bg-gray-800 active:scale-95 transition-all flex items-center gap-3"
             >
               <ChefHat size={22} /> 讓 AI 幫我想料理
             </button>
          </div>
        )}

        {aiThinking && (
          <div className="flex-1 flex flex-col items-center justify-center gap-5">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-200 rounded-full animate-ping opacity-75 w-16 h-16 m-auto"></div>
              <div className="animate-spin text-orange-500 relative z-10 bg-white p-3 rounded-full shadow-sm"><ChefHat size={40} /></div>
            </div>
            <div className="text-center">
              <p className="text-gray-800 font-bold text-lg animate-pulse">交叉比對資料庫中...</p>
              <p className="text-sm text-gray-400 mt-1 font-medium">正在為您挑選消耗食材的最佳方案</p>
            </div>
          </div>
        )}

        {suggestedRecipes.length > 0 && (
          <div className="flex-1 overflow-y-auto space-y-4 animate-in slide-in-from-bottom-4">
            {suggestedRecipes.map(recipe => (
              <div key={recipe.id} onClick={() => setSelectedRecipe(recipe)} className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md hover:border-orange-200 transition-all active:scale-[0.98]">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-gray-800">{recipe.name}</h3>
                  <span className="bg-orange-50 text-orange-600 px-2.5 py-1 rounded-lg text-xs font-bold border border-orange-100">
                    匹配 {recipe.match}%
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap mb-4">
                  {recipe.ingredients.map((ing, i) => (
                    <span key={i} className="text-xs font-bold bg-gray-50 text-gray-600 px-2.5 py-1 rounded-md border border-gray-100">{ing}</span>
                  ))}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-400 font-medium pt-3 border-t border-gray-50">
                  <span className="flex items-center gap-1"><Clock size={14}/> {recipe.time}</span>
                  <span className="flex items-center gap-1"><ChefHat size={14}/> {recipe.difficulty}</span>
                </div>
              </div>
            ))}
            <button onClick={() => setSuggestedRecipes([])} className="w-full py-4 text-center text-gray-400 font-bold hover:text-orange-500 transition-colors">重新演算</button>
          </div>
        )}
      </div>
    );
  };

  // 👤 個人檔案與設定頁面
  const renderUser = () => {
    return (
      <div className="p-5 pb-32 h-full overflow-y-auto animate-in fade-in duration-300 bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">我的帳號</h2>
        
        {/* 用戶基本資料 */}
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden shrink-0 border-2 border-white shadow-sm">
            <User size={32} className="text-gray-400 mt-2" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-800 text-lg">食策管家用戶</h3>
            <p className="text-sm text-gray-400 font-medium">user@fridgechef.com</p>
          </div>
          <button className="p-2 bg-gray-50 rounded-full text-gray-400 hover:text-gray-800 transition-colors">
            <SettingsIcon size={20} />
          </button>
        </div>

        {/* 方案升級區塊 (企劃書定價) */}
        <div className="bg-gray-900 rounded-3xl p-6 shadow-xl relative overflow-hidden mb-6">
          {/* 背景裝飾 */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-yellow-400 mb-2">
              <Crown size={20} className="fill-yellow-400" />
              <span className="font-bold tracking-widest text-sm">PRO 專業版</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">解鎖完整管家能力</h3>
            <p className="text-gray-400 text-sm mb-5 leading-relaxed">
              目前為免費版（每日5道推薦）。升級解鎖無限次生成、無廣告及精確效期通知。
            </p>
            
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <Check size={16} className="text-emerald-400" /> 無限次 AI 進階生成
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <Check size={16} className="text-emerald-400" /> 完全無廣告體驗
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <Check size={16} className="text-emerald-400" /> 精確食材過期前置通知
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleUpgrade}
                className="flex-1 bg-yellow-500 text-gray-900 py-3 rounded-xl font-bold shadow-[0_0_15px_rgba(234,179,8,0.3)] hover:bg-yellow-400 active:scale-95 transition-all text-sm"
              >
                NT$59 / 月
              </button>
              <button 
                onClick={handleUpgrade}
                className="flex-1 bg-gray-800 text-white py-3 rounded-xl font-bold border border-gray-700 hover:bg-gray-700 active:scale-95 transition-all text-sm"
              >
                NT$590 / 年
              </button>
            </div>
          </div>
        </div>

        {/* 系統選單 */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="px-5 py-4 flex items-center justify-between border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 p-2 rounded-lg text-blue-500"><ShieldCheck size={20}/></div>
              <span className="font-bold text-gray-700">隱私與帳號安全</span>
            </div>
            <ChevronRight size={18} className="text-gray-300" />
          </div>
          <div className="px-5 py-4 flex items-center justify-between active:bg-gray-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 p-2 rounded-lg text-red-500"><LogOut size={20}/></div>
              <span className="font-bold text-gray-700">登出帳號</span>
            </div>
            <ChevronRight size={18} className="text-gray-300" />
          </div>
        </div>

        {/* LINE 官方帳號入口 */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-[#06C755] rounded-2xl flex items-center justify-center mb-3 shadow-[0_4px_15px_rgba(6,199,85,0.3)]">
            <MessageCircle size={32} className="text-white fill-white" />
          </div>
          <h4 className="font-bold text-gray-800 mb-1">綁定 LINE 官方帳號</h4>
          <p className="text-xs text-gray-400 mb-4 px-4 leading-relaxed">綁定即可在 LINE 收到食材到期推播，並使用圖文選單快速查詢。</p>
          <button className="w-full bg-[#06C755] text-white py-3 rounded-xl font-bold shadow-md hover:bg-[#05b34c] active:scale-95 transition-all">
            立即綁定 LINE
          </button>
        </div>

        {/* 付費模擬 Modal */}
        {showPayment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 bg-black/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6 flex flex-col items-center text-center shadow-2xl animate-in zoom-in-95 duration-200">
              {paymentStatus === 'processing' ? (
                <>
                  <div className="w-20 h-20 mb-4 rounded-full border-4 border-gray-100 border-t-yellow-500 animate-spin"></div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">處理付款中...</h3>
                  <p className="text-sm text-gray-500">正在連接至安全支付閘道</p>
                </>
              ) : (
                <>
                  <div className="w-20 h-20 mb-4 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={48} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">升級成功！</h3>
                  <p className="text-sm text-gray-500 mb-6">感謝您的訂閱！您已正式成為 PRO 專業版用戶，盡情享受所有進階功能吧！</p>
                  <button 
                    onClick={() => setShowPayment(false)}
                    className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-bold active:scale-95 transition-transform"
                  >
                    開始使用
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-screen w-full bg-gray-100 flex justify-center overflow-hidden font-sans">
      <div className="w-full max-w-md h-full bg-gray-50 flex flex-col relative shadow-[0_0_40px_rgba(0,0,0,0.1)] overflow-hidden sm:border-x border-gray-200">
        
        <main className="flex-1 overflow-y-auto scrollbar-hide relative">
          {currentTab === 'home' && renderHome()}
          {currentTab === 'fridge' && renderFridge()}
          {currentTab === 'scan' && renderCamera()}
          {currentTab === 'recipes' && renderRecipes()}
          {currentTab === 'user' && renderUser()}
        </main>

        {/* 底部導覽列 (掃描模式時隱藏) */}
        {currentTab !== 'scan' && (
          <nav className="bg-white/90 backdrop-blur-md border-t border-gray-200 absolute bottom-0 w-full px-6 py-3 flex justify-between items-center z-40 pb-safe">
            <button onClick={() => setCurrentTab('home')} className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'home' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <Home size={26} className={currentTab === 'home' ? 'fill-orange-50' : ''} /><span className="text-[10px] font-bold">首頁</span>
            </button>
            <button onClick={() => setCurrentTab('fridge')} className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'fridge' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <Refrigerator size={26} className={currentTab === 'fridge' ? 'fill-orange-50' : ''} /><span className="text-[10px] font-bold">虛擬冰箱</span>
            </button>
            
            {/* 突出的掃描按鈕 */}
            <button 
              onClick={() => setCurrentTab('scan')}
              className="bg-gray-900 text-white p-3.5 rounded-full shadow-xl transform -translate-y-5 hover:bg-gray-800 active:scale-90 transition-all ring-4 ring-gray-50"
            >
              <Camera size={26} />
            </button>

            <button onClick={() => setCurrentTab('recipes')} className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'recipes' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <ChefHat size={26} className={currentTab === 'recipes' ? 'fill-orange-50' : ''} /><span className="text-[10px] font-bold">食譜提案</span>
            </button>
            <button onClick={() => setCurrentTab('user')} className={`flex flex-col items-center gap-1 transition-colors ${currentTab === 'user' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <User size={26} className={currentTab === 'user' ? 'fill-orange-50' : ''} /><span className="text-[10px] font-bold">我的</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}