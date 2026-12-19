const CONFIG = {
  appName: 'DramaBox Mini',
  freeEpisodes: 5,
  prices: { single: 2000, vip: 5000, currency: 'Ks' },
  payMethods: ['KBZPay', 'WavePay'],
  demoUserId: 'DEMO-100200',
  categories: ['Popular', 'Revenge', 'Romance', 'Fantasy'],
  // နမူနာဗီဒီယို — သင့်ကိုယ်ပိုင် Video URL များဖြင့် အစားထိုးပါ
  sampleVideo: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  dramas: [
    { id: 1, title: 'ကလဲ့စားချေသူ CEO', cat: ['Popular', 'Revenge'], tag: 'HOT', eps: 40 },
    { id: 2, title: 'ချစ်သူအတု၏ လျို့ဝှက်ချက်', cat: ['Romance'], tag: 'NEW', eps: 30 },
    { id: 3, title: 'နတ်သမီးလေး ပြန်လာပြီ', cat: ['Fantasy'], tag: 'VIP', eps: 50 },
    { id: 4, title: 'ဇနီးဟောင်းက သူဌေးမ', cat: ['Popular', 'Romance'], tag: 'FREE', eps: 12 },
    { id: 5, title: 'မုန်တိုင်းထဲက ကတိ', cat: ['Revenge'], tag: 'HOT', eps: 36 },
    { id: 6, title: 'မင်းသားနဲ့ ကျွန်မ', cat: ['Fantasy', 'Romance'], tag: 'NEW', eps: 28 },
    { id: 7, title: 'ပြန်လည်မွေးဖွားခြင်း', cat: ['Popular', 'Fantasy'], tag: 'VIP', eps: 60 },
    { id: 8, title: 'သစ္စာဖောက်သူများ', cat: ['Revenge'], tag: 'HOT', eps: 32 },
    { id: 9, title: 'နှလုံးသားရဲ့ အဖြေ', cat: ['Romance', 'Popular'], tag: 'FREE', eps: 10 }
  ].map(d => ({ ...d, cover: `https://picsum.photos/seed/drama${d.id}/300/400`, video: null }))
};