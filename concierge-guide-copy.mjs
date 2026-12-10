import { languages, localize } from './concierge-i18n.mjs';

const translations = {
  walk: {
    name: ['历史中心', 'المركز التاريخي', 'ऐतिहासिक केंद्र', 'Centre historique', 'Tarihî merkez'],
    text: [
      '从亚历山大花园出发，步行至红场，最后在莫斯科河边的扎里亚季耶公园结束行程。',
      'ابدأ من حديقة ألكسندر، وامشِ إلى الساحة الحمراء، ثم اختتم الجولة في حديقة زارياديه على ضفة نهر موسكفا.',
      'अलेक्ज़ेंडर गार्डन से शुरू करें, रेड स्क्वायर तक पैदल जाएँ और मॉस्को नदी के किनारे ज़ार्याद्ये पार्क में यात्रा पूरी करें।',
      'Partez du jardin Alexandre, marchez jusqu’à la place Rouge et terminez au parc Zariadié, au bord de la Moskova.',
      'Aleksandr Bahçesi’nden başlayın, Kızıl Meydan’a yürüyün ve Moskova Nehri kıyısındaki Zaryadye Parkı’nda bitirin.',
    ],
  },
  parks: {
    name: ['公园与河滨步道', 'الحدائق والتنزه على ضفاف النهر', 'पार्क और नदी किनारे की सैर', 'Parcs et promenades au bord de l’eau', 'Parklar ve nehir kıyısı'],
    text: [
      '从穆泽翁艺术公园出发，沿河走到高尔基公园。想多走一段的话，可以继续前往涅斯库奇内花园。',
      'ابدأ من موزيون، وامشِ بمحاذاة النهر إلى حديقة غوركي. ولجولة أطول، واصل السير إلى حديقة نيسكوتشني.',
      'मूज़ेओन से शुरू करें और नदी किनारे गोर्की पार्क तक चलें। लंबी सैर के लिए नेस्कुच्नी गार्डन तक जाएँ।',
      'Partez du parc Muzeon, longez la rivière jusqu’au parc Gorki et continuez jusqu’au jardin Neskoutchny si vous souhaitez prolonger la promenade.',
      'Muzeon’dan başlayın ve nehir boyunca Gorki Parkı’na yürüyün. Daha uzun bir yürüyüş için Neskuchny Bahçesi’ne devam edin.',
    ],
  },
  art: {
    name: ['特列季亚科夫画廊', 'معرض تريتياكوف', 'त्रेत्याकोव गैलरी', 'Galerie Tretiakov', 'Tretyakov Galerisi'],
    text: [
      '想了解俄罗斯艺术，可以从特列季亚科夫画廊开始。老馆位于拉夫鲁申斯基巷。画廊有多个场馆，出发前请核对展览地址。',
      'للتعرّف على الفن الروسي، ابدأ بمعرض تريتياكوف. يقع مبناه التاريخي في زقاق لافروشينسكي. وللمعرض عدة مقار، لذا تحقّق من عنوان المعرض الذي تريد زيارته.',
      'रूसी कला के लिए त्रेत्याकोव गैलरी से शुरुआत करें। इसका ऐतिहासिक भवन लावरुशिन्स्की लेन में है। गैलरी के कई केंद्र हैं, इसलिए अपनी प्रदर्शनी का पता जाँचें।',
      'Pour découvrir l’art russe, commencez par la galerie Tretiakov. Le bâtiment historique se trouve dans la ruelle Lavrouchinski. La galerie possède plusieurs sites : vérifiez où se tient votre exposition.',
      'Rus sanatını keşfetmek için Tretyakov Galerisi’nden başlayın. Tarihî bina Lavruşinski Sokağı’ndadır. Galerinin birden çok yeri olduğundan serginin adresini kontrol edin.',
    ],
  },
  family: {
    name: ['带孩子游览全俄展览中心', 'مركز المعارض «في دي إن خا» مع الأطفال', 'बच्चों के साथ VDNKh', 'Le VDNKh en famille', 'Çocuklarla VDNKh'],
    text: [
      '在全俄展览中心可以散步、去儿童游乐场，还能参观航天与航空中心。到访前请查看活动安排和入场条件。',
      'في مركز المعارض «في دي إن خا» يمكنك الجمع بين التنزّه وملاعب الأطفال وزيارة مركز الفضاء والطيران. راجع البرنامج وشروط الزيارة مسبقًا.',
      'VDNKh में टहलें, खेल के मैदानों में जाएँ और अंतरिक्ष व विमानन केंद्र देखें। जाने से पहले कार्यक्रम और प्रवेश की शर्तें देखें।',
      'Au VDNKh, vous pouvez vous promener, profiter des aires de jeux et visiter le Centre de la cosmonautique et de l’aviation. Vérifiez le programme avant votre visite.',
      'VDNKh’de yürüyüşü ve oyun alanlarını Kozmonotluk ve Havacılık Merkezi ziyaretiyle birleştirebilirsiniz. Gitmeden önce programı kontrol edin.',
    ],
  },
  history: {
    name: ['莫斯科历史', 'تاريخ موسكو', 'मॉस्को का इतिहास', 'Histoire de Moscou', 'Moskova tarihi'],
    text: [
      '现存编年史中最早提到莫斯科的记录可追溯至 1147 年。这一年通常被视为莫斯科有文字记载的历史起点。',
      'يعود أقدم ذكر معروف لموسكو في المدونات التاريخية إلى عام 1147. ويُعدّ هذا العام تقليديًا بداية تاريخ المدينة المدوّن.',
      'मॉस्को का पहला ज्ञात लिखित उल्लेख 1147 के एक वृत्तांत में है। परंपरागत रूप से शहर का दर्ज इतिहास इसी साल से गिना जाता है।',
      'La première mention connue de Moscou dans une chronique date de 1147. L’histoire écrite de la ville commence traditionnellement à cette date.',
      'Moskova’nın bilinen ilk yazılı kaydı 1147 yılına ait bir kroniktedir. Şehrin yazılı tarihi geleneksel olarak bu yıldan başlatılır.',
    ],
  },
  kolomna: {
    name: ['科洛姆纳', 'كولومنا', 'कोलोम्ना', 'Kolomna', 'Kolomna'],
    text: [
      '先游览科洛姆纳克里姆林宫和老城，再参观传统果糕博物馆或果糕工厂博物馆。建议提前查询参观安排。',
      'ابدأ من كرملين كولومنا والبلدة القديمة، ثم زر أحد متاحف حلوى الباستيلا. تحقّق من توافر الجولات مسبقًا.',
      'कोलोम्ना के क्रेमलिन और पुराने शहर से शुरू करें, फिर पारंपरिक पास्तिला मिठाई के किसी संग्रहालय में जाएँ। दौरे की उपलब्धता पहले जाँचें।',
      'Commencez par le kremlin de Kolomna et la vieille ville, puis visitez un musée de la pastila. Vérifiez à l’avance les possibilités de visite.',
      'Kolomna Kremlini ve eski şehirden başlayın, ardından geleneksel pastila tatlısına ayrılmış müzelerden birini gezin. Ziyaret seçeneklerini önceden kontrol edin.',
    ],
  },
  sergiev: {
    name: ['谢尔吉耶夫镇', 'سيرغييف بوساد', 'सेर्गियेव पोसाद', 'Serguiev Possad', 'Sergiyev Posad'],
    text: [
      '从圣三一谢尔吉修道院开始。有时间的话，可以前往城郊的革责玛尼切尔尼戈夫修道院。',
      'ابدأ من دير الثالوث للقديس سرجيوس. وإذا اتّسع الوقت، فزر دير غتسيماني تشيرنيغوف على أطراف المدينة.',
      'ट्रिनिटी लाव्रा से शुरुआत करें। समय हो तो शहर के बाहरी हिस्से में गेथसेमनी चेर्निगोव मठ जाएँ।',
      'Commencez par la laure de la Trinité-Saint-Serge. Si vous avez le temps, visitez le skite Gethsémani-Tchernigov en périphérie.',
      'Aziz Sergius Teslis Manastırı’ndan başlayın. Vaktiniz varsa şehrin kenarındaki Getsemani Çernigov Manastırı’nı ziyaret edin.',
    ],
  },
  zvenigorod: {
    name: ['兹韦尼哥罗德', 'زفينيغورود', 'ज़्वेनिगोरोद', 'Zvenigorod', 'Zvenigorod'],
    text: [
      '先漫步兹韦尼哥罗德老城，再去萨维诺-斯托罗热夫斯基修道院。修道院内设有博物馆。',
      'تمشَّ في المركز التاريخي لزفينيغورود، ثم توجّه إلى دير سافينو ستوروجيفسكي. يوجد متحف في الدير.',
      'ज़्वेनिगोरोद के ऐतिहासिक केंद्र में टहलें, फिर साविनो-स्तोरोझेव्स्की मठ जाएँ। मठ परिसर में एक संग्रहालय है।',
      'Promenez-vous dans le centre historique de Zvenigorod, puis visitez le monastère Savvino-Storojevski. Il abrite un musée.',
      'Zvenigorod’un tarihî merkezini yürüyerek gezin, ardından Savvino-Storojevski Manastırı’na gidin. Manastırda bir müze bulunur.',
    ],
  },
  abramtsevo: {
    name: ['阿布拉姆采沃', 'أبرامتسيفو', 'अब्राम्त्सेवो', 'Abramtsevo', 'Abramtsevo'],
    text: [
      '阿布拉姆采沃是与作家阿克萨科夫和赞助人马蒙托夫有关的庄园博物馆。可以在庄园散步，并欣赏阿布拉姆采沃艺术圈的作品。',
      'أبرامتسيفو متحف في ضيعة ارتبطت بأكساكوف ومامونتوف. يمكنك التنزّه في الضيعة ومشاهدة أعمال فنّاني حلقة أبرامتسيفو.',
      'अब्राम्त्सेवो एक ऐतिहासिक एस्टेट संग्रहालय है, जिसका संबंध अक्साकोव और मामोंतोव से है। परिसर में टहलें और अब्राम्त्सेवो समूह की कलाकृतियाँ देखें।',
      'Abramtsevo est un domaine-musée lié à Aksakov et Mamontov. Promenez-vous dans le domaine et découvrez les œuvres des artistes du cercle d’Abramtsevo.',
      'Abramtsevo, Aksakov ve Mamontov’la ilişkilendirilen bir malikâne müzesidir. Arazide yürüyebilir ve Abramtsevo çevresinin sanat eserlerini görebilirsiniz.',
    ],
  },
};

export function guideCopy(language, guide, field) {
  const index = languages.indexOf(language);
  if (index < 2) return localize(language, guide[field] ?? guide.text);
  const translation = translations[guide.id];
  return translation[field === 'name' ? 'name' : 'text'][index - 2];
}
