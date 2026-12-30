'use strict';

(() => {
  const MODEL = 'gemini-3.5-flash-lite';
  const DAILY_LIMIT = 1500;
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  const KEYS = { api: 'minbar_gemini_key', cache: 'minbar_dictionary_cache_v2', quota: 'minbar_daily_quota_v2' };
  const $ = (id) => document.getElementById(id);
  const state = { historyArray: [], currentIndex: -1, recognition: null, listening: false, sourceLang: 'en', toastTimer: null };

  // Built-in offline-first vocabulary. Harakaat are applied to the exact Urdu equivalent.
  // Format: English term | Urdu script | Indo-Pak vocalized form | Roman Urdu | concise explanation.
  const BUILTIN_ROWS = `
Patience|صبر|صَبْرٌ|Sabr|Mushkil waqt mein himmat aur istiqamat ke saath khud ko sambhalna. Jaldbazi aur mayoosi se bach kar sahi kaam par qayam rehna.
Gratitude|شکر|شُکْرٌ|Shukr|Allah ki nematon ko pehchanna aur unki qadr karna. Zaban se hamd aur amal se nematon ka durust istemal karna.
Forgiveness|استغفار|اِسْتِغْفَارٌ|Istighfar|Apni ghalti par Allah se maghfirat maangna. Gunah chhor kar behtari ki taraf lautne ka irada karna.
Trust in Allah|توکل|تَوَكُّلٌ|Tawakkul|Apni jaiz koshish poori karne ke baad natija Allah ke hawale karna. Asbab ikhtiyar karna aur dil ka bharosa Allah par rakhna.
Sincerity|اخلاص|إِخْلَاصٌ|Ikhlas|Neki sirf Allah ki raza ke liye karna. Dikhawa aur logon ki tareef ko maqsad na banana.
Mercy|رحمت|رَحْمَةٌ|Rahmah|Narmi, shafqat aur doosron ki takleef ka ehsaas. Quwwat hone ke bawajood reham ka rawayya rakhna.
Repentance|توبہ|تَوْبَةٌ|Tawbah|Gunah par nadamat, use chhorna aur dobara na karne ka pakka irada. Kisi ka haq mara ho to use lautana bhi zaroori hai.
Justice|عدل|عَدْلٌ|Adl|Har shakhs ko uska haq dena aur faisle mein insaf karna. Apne khilaf bhi sach aur insaf ka saath dena.
Modesty|حیا|حَيَاءٌ|Haya|Andar ki woh sharm-o-haya jo insan ko be-hayai se rokti hai. Guftagu, libas aur rawayye mein waqar rakhna.
Charity|صدقہ|صَدَقَةٌ|Sadaqah|Allah ki raza ke liye maal ya faida doosron tak pahunchana. Muskurahat aur madad bhi sadaqah ho sakti hai.
Intention|نیت|نِيَّةٌ|Niyyah|Kisi kaam ke peeche dil ka maqsad. Amal ki qeemat aur simt ko niyyat gehra asar deti hai.
Wisdom|حکمت|حِكْمَةٌ|Hikmah|Sahi baat ko sahi waqt aur sahi tareeqe se samajhna aur kehna. Ilm ko amal mein durust jagah lagana.
Knowledge|علم|عِلْمٌ|Ilm|Haqeeqat ko daleel aur samajh ke saath jaan-na. Faida mand ilm insan ko behtar amal ki taraf le jata hai.
Faith|ایمان|إِيمَانٌ|Iman|Dil se tasdeeq, zaban se iqrar aur zindagi mein uska asar. Iman zimmedari aur nek amal ki taraf bulata hai.
Belief|عقیدہ|عَقِيدَةٌ|Aqeedah|Woh bunyadi yaqeen jise insan sach samajh kar apnata hai. Aqeedah ko ilm aur daleel se samajhna chahiye.
Worship|عبادت|عِبَادَةٌ|Ibadat|Allah ki bandagi aur ita'at. Ibadat mein dil ka ikhlas aur amal ki durusti dono aham hain.
Prayer|نماز|صَلَاةٌ|Salah|Allah ke saamne muqarrar tareeqe se kharay ho kar bandagi karna. Namaz yaad-e-Ilahi aur discipline paida karti hai.
Supplication|دعا|دُعَاءٌ|Dua|Allah se apni zaroorat, umeed aur madad maangna. Dua ke saath koshish aur sabr bhi jari rakhein.
Remembrance|ذکر|ذِكْرٌ|Zikr|Dil aur zaban se Allah ko yaad karna. Zikr ghaflat kam karta aur dil ko Allah ki taraf mutawajjah karta hai.
Quran|قرآن|قُرْآنٌ|Quran|Allah ki nazil karda hidayat ki kitab. Isay samajh kar parhna aur zindagi mein rehnumai lena maqsad hai.
Revelation|وحی|وَحْيٌ|Wahi|Allah ka apne nabi ko paigham pahunchana. Wahi deen ki bunyadi rehnumai ka zariya hai.
Prophet|نبی|نَبِيٌّ|Nabi|Allah ka chuna hua paighambar jo logon tak hidayat pahunchata hai. Nabi ki taleem aur misaal se rehnumai milti hai.
Messenger|رسول|رَسُولٌ|Rasool|Allah ka bheja hua paighambar. Rasool ka paigham amanat ke saath logon tak pahunchta hai.
Guidance|ہدایت|هِدَايَةٌ|Hidayat|Sahi raasta pehchanne aur us par chalne ki rehnumai. Hidayat ke liye sachchi talab aur amal zaroori hain.
Truth|حق|حَقٌّ|Haq|Sach aur woh cheez jo durust aur wajib-ul-ada ho. Haq ko pehchan kar qabool karna insaf ka hissa hai.
Falsehood|باطل|بَاطِلٌ|Batil|Ghalat, be-bunyad ya haq ke khilaf baat. Batil se bachne ke liye daleel aur sachchai ko parakhna chahiye.
Knowledgeable|عالم|عَالِمٌ|Aalim|Woh shakhs jo ilm rakhta ho aur uski zimmedari bhi samjhe. Ilm ke saath tawazu aur amal zaroori hain.
Student|طالب علم|طَالِبُ عِلْمٍ|Talib-e-ilm|Ilm hasil karne wala. Achha talib-e-ilm sawal karta, daleel dekhta aur seekhi hui baat par amal karta hai.
Learning|تعلم|تَعَلُّمٌ|Taa'allum|Nayi baat samajhne aur apni salahiyat behtar banane ka amal. Seekhne mein sabr aur musalsal mehnat chahiye.
Reflection|تدبر|تَدَبُّرٌ|Tadabbur|Kisi baat par gehrai se ghour karna aur uske maani samajhna. Quran ko tadabbur ke saath parhna samajh ko gehra karta hai.
Understanding|فہم|فَهْمٌ|Fahm|Baat ka matlab aur uska pas-e-manzar samajhna. Sirf alfaaz nahi, maqsad bhi samajhna zaroori hai.
Evidence|دلیل|دَلِيلٌ|Daleel|Kisi dawe ko support karne wali wajah ya saboot. Faisla karne se pehle daleel ko jaanchna chahiye.
Proof|ثبوت|ثُبُوتٌ|Suboot|Kisi baat ke sach hone ka saboot. Mazboot dawe ke liye wazeh aur qabil-e-bharosa suboot chahiye.
Question|سوال|سُؤَالٌ|Sawal|Kisi baat ko samajhne ke liye poochha gaya jumla. Achha sawal ilm aur wazahat ka darwaza kholta hai.
Answer|جواب|جَوَابٌ|Jawab|Sawal ka wazeh response. Jawab sachcha, relevant aur samajhne mein asan hona chahiye.
Wisdom in speech|دانائی|دَانَائِي|Danai|Soch samajh kar baat karna aur beja alfaaz se bachna. Danai mein ilm, tajurba aur narmi shamil hain.
Honesty|سچائی|سَچَّائِي|Sachchai|Baat aur amal mein sach ka saath dena. Sach bolna bharosa paida karta hai, chahe mushkil ho.
Truthfulness|صدق|صِدْقٌ|Sidq|Niyyat, guftagu aur amal mein sachchai. Sidq insan ko dhoke aur dohre rawayye se bachata hai.
Trustworthiness|امانت|أَمَانَةٌ|Amanat|Di hui zimmedari, cheez ya raaz ki hifazat karna. Amanat mein khayanat na karna zaroori hai.
Promise|وعدہ|وَعْدٌ|Wada|Aane wale kaam ka pakka iqrar. Wada karne se pehle sochna aur phir use poora karna chahiye.
Commitment|عہد|عَهْدٌ|Ahd|Kisi zimmedari ya wada ko qabool karna. Ahd ko poora karna kirdar ki mazbooti hai.
Responsibility|ذمہ داری|مَسْؤُولِيَّةٌ|Zimmedari|Apne farz aur faislon ka bojh qabool karna. Zimmedar insan kaam ko waqt par aur imandari se karta hai.
Accountability|جوابدہی|مُحَاسَبَةٌ|Jawabdehi|Apne aamaal aur faislon ka hisab dene ka tasawwur. Jawabdehi insan ko soch samajh kar amal karna sikhati hai.
Self-control|ضبط نفس|ضَبْطُ النَّفْسِ|Zabt-e-nafs|Apni khwahish aur ghusse ko qabu mein rakhna. Har jazbe par foran amal karna zaroori nahi.
Discipline|نظم و ضبط|نَظْمٌ وَضَبْطٌ|Nazm-o-zabt|Apne waqt aur kaam ko munazzam rakhna. Chhoti pabandiyan bade maqsad tak pahunchati hain.
Perseverance|استقامت|اِسْتِقَامَةٌ|Istaqamat|Mushkil ke bawajood sahi raaste par lage rehna. Natija der se aaye tab bhi nek koshish jari rakhna.
Courage|بہادری|شَجَاعَةٌ|Shujaat|Darr ke bawajood sahi kaam karne ki himmat. Shujaat ka matlab be-sochi risk lena nahi.
Hope|امید|أَمَلٌ|Umeed|Behtari ki tawaqqo aur Allah ki rehmat se achha gumaan. Umeed ke saath amal aur koshish bhi honi chahiye.
Fear of God|تقویٰ|تَقْوَىٰ|Taqwa|Allah ka ehsaas rakh kar gunah se bachna aur farz ada karna. Taqwa tanhai aur logon ke saamne dono jagah hota hai.
Consciousness|احساس|إِحْسَاسٌ|Ehsaas|Apne aur doosron ke halaat ko mehsoos karna. Ehsaas se rawayye mein narmi aur zimmedari aati hai.
Love|محبت|مَحَبَّةٌ|Muhabbat|Dil ka lagao aur khairkhwahi. Sachi muhabbat izzat, amanat aur zimmedari ke saath hoti hai.
Kindness|مہربانی|مُهْرَبَانِي|Meherbani|Doosron ke saath narmi aur madad ka rawayya. Chhoti meherbani bhi kisi ka din behtar kar sakti hai.
Compassion|شفقت|شَفَقَةٌ|Shafqat|Doosre ki takleef samajh kar uske liye narmi rakhna. Shafqat sirf jazba nahi, madad ka amal bhi hai.
Peace|سلامتی|سَلَامَةٌ|Salamati|Nuqsan, khauf aur jhagde se mehfooz rehna. Apne rawayye se aman ko barhana chahiye.
Patience in hardship|تحمل|تَحَمُّلٌ|Tahammul|Takleef ya ikhtilaf ko bardasht karte hue had se na guzarna. Tahammul kamzori nahi, apne aap par qabu hai.
Anger|غصہ|غَضَبٌ|Ghussa|Napasand baat par paida hone wala jazba. Ghusse mein faisla karne ke bajaye ruk kar sochna behtar hai.
Envy|حسد|حَسَدٌ|Hasad|Doosre ki nemat khatam hone ki tamanna. Hasad ke bajaye apni behtari ki koshish aur shukr karein.
Jealousy|رشک|غِبْطَةٌ|Rashk|Kisi ki achhi nemat dekh kar apne liye bhi halal khair chahna, baghair uski nemat mitane ki tamanna ke.
Pride|تکبر|تَكَبُّرٌ|Takabbur|Apne aap ko doosron se bara samajhna aur haq ko thukrana. Tawazu is rawayye ka ilaaj hai.
Humility|عاجزی|تَوَاضُعٌ|Aajizi|Apni haisiyat samajh kar narmi rakhna. Aajizi ka matlab apne haq se dastbardar hona nahi.
Arrogance|غرور|غُرُورٌ|Ghurur|Apni salahiyat ya maal par dhoka kha kar doosron ko kam samajhna. Ghurur insan ko haq sunne se rokta hai.
Backbiting|غیبت|غِيبَةٌ|Gheebat|Kisi ki ghair mojoodgi mein uski aisi sachchi baat kehna jo use buri lage. Is se izzat aur rishton ko nuqsan hota hai.
Slander|بہتان|بُهْتَانٌ|Buhtan|Kisi par jhoota ilzam lagana. Baghair saboot kisi ki izzat par baat na karein.
Gossip|چغلی|نَمِيمَةٌ|Chughli|Logon ki baatein idhar udhar le ja kar fasad paida karna. Aisi guftagu se door rehna behtar hai.
Mockery|مذاق اڑانا|سُخْرِيَةٌ|Mazaq urana|Kisi ko zaleel karne ke liye uska mazaq banana. Izzat ke saath guftagu karein.
Lying|جھوٹ|كَذِبٌ|Jhoot|Haqeeqat ke khilaf baat kehna. Jhoot bharosa todta aur naye jhoot paida karta hai.
Cheating|دھوکا|غِشٌّ|Dhoka|Kisi ko ghalat fehmi mein rakh kar faida uthana. Muamlaat mein safai aur imandari zaroori hai.
Oppression|ظلم|ظُلْمٌ|Zulm|Kisi ka haq dabana ya na-insafi karna. Zulm se bachna aur mazloom ka saath dena chahiye.
Corruption|فساد|فَسَادٌ|Fasad|Nizam ya muashray mein bigaad aur nuqsan phailana. Apne faide ke liye amanat aur insaf ko na bechein.
Wastefulness|اسراف|إِسْرَافٌ|Israf|Zaroorat se zyada kharch ya istemal karna. Maal, waqt aur wasail ko soch samajh kar istemal karein.
Moderation|اعتدال|اِعْتِدَالٌ|Aitidal|Har kaam mein munasib had aur tawazun rakhna. Na ifrat, na tafreet; zaroorat ke mutabiq rawayya.
Contentment|قناعت|قَنَاعَةٌ|Qanaat|Halal koshish ke saath jo mila us par dil ka itminan. Qanaat ka matlab taraqqi ki koshish chhorna nahi.
Generosity|سخاوت|سَخَاوَةٌ|Sakhawat|Khushi se maal, waqt ya madad dena. Sakhawat mein ehsan jatana nahi hota.
Misery|بخل|بُخْلٌ|Bukhl|Wajib ya munasib jagah par dene se beja ruk jana. Bukhl dil ko tang aur rishton ko kamzor karta hai.
Wealth|مال|مَالٌ|Maal|Duniya ki milkiyat aur wasail. Maal ek amanat hai; ise halal tareeqe se kamana aur kharch karna chahiye.
Provision|رزق|رِزْقٌ|Rizq|Allah ki taraf se milne wali rozi aur nematein. Rizq ke liye halal mehnat aur shukr dono zaroori hain.
Blessing|نعمت|نِعْمَةٌ|Nemat|Allah ki taraf se milne wali khair aur sahulat. Nemat ki qadr uska durust istemal hai.
Need|ضرورت|ضَرُورَةٌ|Zaroorat|Woh cheez jo zindagi ya kaam ke liye waqai darkar ho. Khwahish aur zaroorat mein farq samajhna mufeed hai.
Desire|خواہش|رَغْبَةٌ|Khwahish|Dil ka kisi cheez ki taraf mailan. Har khwahish poori karna zaroori ya faidemand nahi.
Worldly life|دنیا|دُنْيَا|Dunya|Maujooda aarzi zindagi aur uske imtihan. Dunya ko maqsad nahi, zimmedari aur aakhirat ki tayyari ka zariya samjhein.
Hereafter|آخرت|آخِرَةٌ|Aakhirat|Maut ke baad ki zindagi aur hisab. Aakhirat ka yaqeen amal ko maani aur jawabdehi deta hai.
Death|موت|مَوْتٌ|Maut|Dunyawi zindagi ka ikhtitam. Maut ki yaad insan ko waqt aur aamaal ki qadr sikhati hai.
Life|زندگی|حَيَاةٌ|Zindagi|Jeene ka waqt aur mauqa. Zindagi ko khair, ilm aur zimmedari mein lagana chahiye.
Time|وقت|وَقْتٌ|Waqt|Zindagi ka qeemti wasila jo guzar kar wapas nahi aata. Waqt ko aham kaamon ke liye mehfooz rakhein.
Family|خاندان|عَائِلَةٌ|Khandan|Qareebi rishton ka gharana. Khandan mein huqooq, izzat aur zimmedari ka khayal rakhein.
Parents|والدین|وَالِدَانِ|Walidain|Maa aur baap. Unke saath ihsan, adab aur munasib khidmat ka rawayya rakhein.
Mother|ماں|أُمٌّ|Maan|Bachche ki parwarish aur muhabbat ka aham rishta. Maa ke saath narmi aur qadr se pesh aana chahiye.
Father|باپ|أَبٌ|Baap|Walid jo parwarish aur zimmedari mein kirdar ada karta hai. Baap ke saath izzat aur insaf se pesh aayein.
Children|اولاد|أَوْلَادٌ|Aulad|Bachche jin ki parwarish aur taleem amanat hai. Unki zarooriyat aur tarbiyat ko sanjeedgi se lena chahiye.
Marriage|نکاح|نِكَاحٌ|Nikah|Mard aur aurat ka sharai aqd aur zimmedar rishta. Is mein razamandi, huqooq aur husn-e-sulook aham hain.
Spouse|شریک حیات|زَوْجٌ|Shareek-e-hayat|Zindagi ka humsafar. Rishta izzat, mashware, wafadari aur zimmedari se mazboot hota hai.
Neighbor|پڑوسی|جَارٌ|Parosi|Qareeb rehne wala shakhs. Parosi ko takleef na dena aur zaroorat par madad karna achha rawayya hai.
Orphan|یتیم|يَتِيمٌ|Yateem|Woh bachcha jis ka walid wafat ho gaya ho. Yateem ke maal aur izzat ki hifazat karna zaroori hai.
Poor|غریب|فَقِيرٌ|Ghareeb|Woh shakhs jiske paas zaroori wasail kam hon. Uski izzat ke saath madad karein, ehsan na jatayein.
Needy|محتاج|مُحْتَاجٌ|Mohtaj|Woh shakhs jise kisi zaroorat mein sahare ki zaroorat ho. Madad karte waqt uski izzat aur privacy ka khayal rakhein.
Society|معاشرہ|مُجْتَمَعٌ|Muashra|Logon ka mushtarka nizam aur zindagi. Behtar muashra insaf, amanat aur taawun se banta hai.
Community|برادری|جَمَاعَةٌ|Baradari|Logon ka aisa giroh jo mushtarka talluq ya maqsad rakhta ho. Ikhtilaf ke bawajood insaf aur adab rakhein.
Brotherhood|بھائی چارہ|أُخُوَّةٌ|Bhai chara|Logon ke darmiyan apnayat aur madad ka rishta. Bhai chara haq aur insaf ke saath qaim rehta hai.
Equality|مساوات|مُسَاوَاةٌ|Musawat|Logon ko insani izzat aur bunyadi huqooq mein barabar samajhna. Nasab ya maal par takabbur na karein.
Rights|حقوق|حُقُوقٌ|Huqooq|Woh zimmedariyan aur hisson jo doosron ke liye wajib hon. Apne huqooq ke saath doosron ke huqooq bhi ada karein.
Duty|فرض|فَرْضٌ|Farz|Woh zimmedari jo lazim ho. Farz ko samajh kar aur waqt par ada karna chahiye.
Obligation|واجب|وَاجِبٌ|Wajib|Aisa lazim ya zaroori kaam jise ada karna chahiye. Iski tafseel fiqhi maslak ke mutabiq samjhi ja sakti hai.
Permission|اجازت|إِذْنٌ|Ijazat|Kisi kaam ki raza ya manzoori. Doosron ki hudood aur ijazat ka ehtiram karein.
Prohibition|حرام|حَرَامٌ|Haram|Woh kaam jise deen ne mana kiya ho. Kisi cheez ko haram kehne mein daleel aur ilm zaroori hain.
Permissible|حلال|حَلَالٌ|Halal|Woh cheez ya amal jo shar'an jaiz ho. Halal rozi aur halal rawayya ikhtiyar karein.
Ethics|اخلاق|أَخْلَاقٌ|Akhlaq|Insan ka kirdar aur doosron se pesh aane ka tareeqa. Achhe akhlaq ilm ko amal mein dikhate hain.
Character|کردار|كَرَاكْتَر|Kirdar|Insan ki aadat, rawayya aur amal ka majmua. Kirdar rozmarra ke chhote faislon se banta hai.
Respect|احترام|اِحْتِرَامٌ|Ehteram|Doosron ki izzat aur hurmat ka lihaz. Ikhtilaf mein bhi adab qaim rakhein.
Dignity|عزت|كَرَامَةٌ|Izzat|Insan ki hurmat aur waqar. Kisi ki izzat ko mazaq ya ilzam se nuqsan na pahunchayein.
Tolerance|برداشت|تَسَامُحٌ|Bardasht|Ikhtilaf ko tahammul aur adab se sunna. Bardasht ka matlab zulm ko qabool karna nahi.
Cooperation|تعاون|تَعَاوُنٌ|Taawun|Neki aur mufeed kaam mein ek doosre ka saath dena. Mil kar kaam karne se mushkil asan hoti hai.
Consultation|مشورہ|مَشُورَةٌ|Mashwara|Faisle se pehle samajhdar logon ki rai lena. Mashwara kar ke zimmedari se faisla karein.
Decision|فیصلہ|قَرَارٌ|Faisla|Soch aur maloomat ke baad kisi raaste ka intikhab. Faisle mein natije aur huqooq ko dekhein.
Effort|کوشش|جُهْدٌ|Koshish|Maqsad ke liye lagayi gayi mehnat. Niyyat durust rakh kar musalsal koshish karein.
Hard work|محنت|مَحَنَّةٌ|Mehnat|Maqsad hasil karne ke liye waqt aur taqat lagana. Mehnat ko hikmat aur istiqamat ke saath jorein.
Success|کامیابی|نَجَاحٌ|Kamyabi|Maqsad ko durust tareeqe se hasil karna. Asal kamyabi mein kirdar aur aakhirat ki bhalai bhi shamil hai.
Failure|ناکامی|فَشَلٌ|Nakami|Kisi koshish ka mutawaqqa natija na milna. Nakami se sabaq le kar tareeqa behtar banaya ja sakta hai.
Mistake|غلطی|خَطَأٌ|Ghalti|Anjaane ya ghalat andaze se hone wala amal. Ghalti tasleem karna aur islah karna behtari hai.
Lesson|سبق|دَرْسٌ|Sabaq|Tajurbe ya taleem se milne wali samajh. Sabaq tab faida deta hai jab us par amal ho.
Change|تبدیلی|تَغْيِيرٌ|Tabdeeli|Haalat ya rawayye ka badalna. Behtar tabdeeli chhote aur mustaqil qadam se aati hai.
Reform|اصلاح|إِصْلَاحٌ|Islah|Ghalat cheez ko durust aur behtar banana. Islah mein hikmat, ilm aur narmi kaam aate hain.
Purification|تزکیہ|تَزْكِيَةٌ|Tazkiyah|Nafs aur kirdar ko burai se saaf karna. Apni niyyat aur aadaton ka jaiza lete rehna chahiye.
Soul|نفس|نَفْسٌ|Nafs|Insan ka andarooni wajood aur khwahishat. Nafs ki tarbiyat aur islah musalsal amal hai.
Heart|دل|قَلْبٌ|Dil|Jazbaat, niyyat aur andarooni rujhan ka markaz. Dil ko hasad, bughz aur takabbur se saaf rakhein.
Mind|ذہن|ذِهْنٌ|Zehn|Sochne, yaad rakhne aur samajhne ki salahiyat. Zehn ko ilm aur ghour se behtar banayein.
Conscience|ضمیر|ضَمِيرٌ|Zameer|Andar ka ehsaas jo ghalat aur sahi par tawajjuh dilata hai. Zameer ko sachchai aur ilm se zinda rakhein.
Purity|پاکیزگی|طَهَارَةٌ|Pakizgi|Jismani aur ma'nawi safai. Safai, taharat aur paak niyyat ka khayal rakhein.
Cleanliness|صفائی|نَظَافَةٌ|Safai|Jism, kapron aur mahaul ko saaf rakhna. Safai sehat aur doosron ke ehtiram ka hissa hai.
Health|صحت|صِحَّةٌ|Sehat|Jism aur zehan ki behtari. Sehat ki hifazat ke liye munasib ghiza, aaram aur ilaaj zaroori hain.
Food|کھانا|طَعَامٌ|Khana|Ghazai zaroorat poori karne wali cheez. Halal, paak aur aitidal ke saath khana chahiye.
Water|پانی|مَاءٌ|Pani|Zindagi ke liye bunyadi zaroorat. Pani zaya na karein aur is nemat ki qadr karein.
Environment|ماحول|بِيئَةٌ|Mahol|Hamare gird-o-pesh ki fiza, zameen aur makhlooq. Mahol ko saaf aur mehfooz rakhna mushtarka zimmedari hai.
Creation|مخلوق|مَخْلُوقٌ|Makhlooq|Allah ki paida ki hui tamam makhlooq. Insan ko doosri makhlooq ke saath zulm se bachna chahiye.
Creator|خالق|خَالِقٌ|Khaliq|Paida karne wala. Islami aqeede mein Allah tamam kainat ka Khaliq hai.
God|اللہ|اللّٰهُ|Allah|Islam mein wahid mabood aur tamam kainat ka Khaliq. Ibadat sirf Allah ke liye hai.
Oneness of God|توحید|تَوْحِيدٌ|Tawheed|Allah ko zaat, sifat aur ibadat mein yakta maanna. Ibadat aur dua mein kisi ko Allah ka shareek na banana.
Polytheism|شرک|شِرْكٌ|Shirk|Allah ke khaas haq mein kisi ko shareek thehrana. Tawheed ko samajhna shirk se bachne mein madad deta hai.
Hypocrisy|منافقت|نِفَاقٌ|Nifaq|Zahir aur batin mein aisa ikhtilaf jo dhoke aur be-ikhlasi par mabni ho. Apne andar sachchai paida karein.
Obedience|اطاعت|طَاعَةٌ|Itaat|Durust hukm ko maan kar us par amal karna. Ita'at mein Allah ki farmabardari bunyadi hai.
Disobedience|نافرمانی|مَعْصِيَةٌ|Nafarmani|Jaante hue durust hukm ki khilaf warzi. Ghalti ke baad tawbah aur islah ka raasta khula hai.
Grief|غم|حُزْنٌ|Gham|Nuqsan ya takleef par dil ka ranj. Gham mein sahara, dua aur waqt ki zaroorat ho sakti hai.
Happiness|خوشی|فَرَحٌ|Khushi|Dil ka masarrat mehsoos karna. Khushi mein shukr aur doosron ke saath khair baantna achha hai.
Patience and gratitude|صبر و شکر|صَبْرٌ وَشُكْرٌ|Sabr-o-Shukr|Mushkil mein sabr aur asani mein shukr ka rawayya. Dono insan ko tawazun aur Allah ki yaad dete hain.
Reliance|بھروسہ|ثِقَةٌ|Bharosa|Kisi par aitimad rakhna. Bharosa soch samajh kar aur amanat ke saath qayam hota hai.
Forgiveness of people|معافی|عَفْوٌ|Maafi|Doosre ki ghalti ko dar-guzar karna. Maafi dil ka bojh kam kar sakti hai, magar zulm se hifazat bhi zaroori hai.
Pardon|درگزر|صَفْحٌ|Darguzar|Badla lene ki qudrat ke bawajood narmi se chhor dena. Darguzar ko hikmat aur insaf ke saath istemal karein.
Reconciliation|صلح|صُلْحٌ|Sulh|Jhagde ko insaf aur razamandi se khatam karna. Sulh mein dono taraf ke huqooq ka lihaz zaroori hai.
Unity|اتحاد|اِتِّحَادٌ|Ittihad|Mushtarka khair ke liye mil kar rehna. Ittihad ka matlab haq aur insaf ko chhorna nahi.
Freedom|آزادی|حُرِّيَّةٌ|Azadi|Jaiz hudood ke andar intikhab aur amal ki gunjaish. Azadi ke saath zimmedari bhi hoti hai.
Safety|حفاظت|حِفَاظَةٌ|Hifazat|Nuqsan aur khatre se bachao. Apni aur doosron ki jaan-o-maal ki hifazat karein.
Privacy|رازداری|خُصُوصِيَّةٌ|Raazdari|Kisi ki zaati baat aur maloomat ka ehtiram. Baghair ijazat kisi ka raaz na phailayein.
Conversation|گفتگو|مُحَادَثَةٌ|Guftagu|Do ya zyada logon ke darmiyan baat cheet. Guftagu mein sunna, adab aur sachchai aham hain.
Silence|خاموشی|صَمْتٌ|Khamoshi|Baat na karna. Jab bolna nuqsan de ya ilm na ho to khamoshi behtar ho sakti hai.
Speech|بات|كَلَامٌ|Baat|Zaban se apne khayalat ka izhar. Bolne se pehle sochna aur narmi rakhna chahiye.
Good deeds|نیک اعمال|أَعْمَالٌ صَالِحَةٌ|Nek aamaal|Woh kaam jo Allah ki raza aur makhlooq ki bhalai ke liye hon. Ikhlas aur durust tareeqa dono zaroori hain.
Sin|گناہ|ذَنْبٌ|Gunah|Aisa amal jo Allah ke hukm ki khilaf warzi ho. Gunah ke baad nadamat, tawbah aur islah karein.
Reward|اجر|أَجْرٌ|Ajr|Nek amal ka badla. Ajr ki umeed ke saath amal mein ikhlas rakhein.
Punishment|سزا|عُقُوبَةٌ|Saza|Ghalat amal par diya gaya anjaam. Faisle mein insaf aur munasib hudood zaroori hain.
Paradise|جنت|جَنَّةٌ|Jannat|Aakhirat ki nematon aur salamati ka ghar. Quran mein iman aur nek amal walon ke liye basharat hai.
Hellfire|جہنم|جَهَنَّمُ|Jahannam|Aakhirat ki saza ka maqam. Iska zikr insan ko gunah se bachne aur tawbah ki taraf mutawajjah karta hai.
Angel|فرشتہ|مَلَكٌ|Farishta|Allah ki makhlooq jo uske hukm ki ita'at karti hai. Farishton par iman Islami aqeede ka hissa hai.
Devil|شیطان|شَيْطَانٌ|Shaitan|Woh sarkash jo insan ko burai ki taraf waswasa deta hai. Waswason se bachne ke liye Allah ki panah aur hoshyari ikhtiyar karein.
Satanic whisper|وسوسہ|وَسْوَسَةٌ|Waswasa|Dil mein aane wala gumrah karne wala khayal. Har khayal haqeeqat nahi; use ilm aur aqal se parakhna chahiye.
Fate|تقدیر|قَدَرٌ|Qadar|Allah ka ilm aur taqdeer ka tasawwur. Is par iman ke saath insan apni ikhtiyari zimmedari bhi ada karta hai.
Destiny|قسمت|نَصِيبٌ|Qismat|Insan ke hissay mein aane wala muqaddar. Qismat ka hawala de kar apni koshish aur jawabdehi na chhorein.
Trial|آزمائش|اِبْتِلَاءٌ|Aazmaish|Aisa halaat jo insan ke sabr aur rawayye ko parakhte hain. Aazmaish mein dua, sabr aur durust amal karein.
Test|امتحان|اِمْتِحَانٌ|Imtihan|Ilm ya salahiyat ko jaanchne ka mauqa. Imtihan ki tayyari mehnat aur tawakkul ke saath karein.
Ease|آسانی|يُسْرٌ|Asani|Mushkil ke muqable mein sahulat. Asani milne par shukr aur doosron ke liye narmi rakhein.
Difficulty|مشکل|عُسْرٌ|Mushkil|Aisa halaat jismein zyada mehnat ya sabr darkar ho. Mushkil ko tukron mein baant kar hal talash karein.

`.trim();

  const dictionary = new Map();
  const normalize = (s) => String(s || '').normalize('NFKC').toLocaleLowerCase().trim().replace(/[ًٌٍَُِّْٰـ]/g, '').replace(/[’']/g, '').replace(/\s+/g, ' ');
  const addTerm = (row) => {
    const [english, urdu, harakaat, roman, explanation] = row.split('|');
    if (!english || !urdu || !roman) return;
    const item = { source: english, sourceLang: 'en', english, urdu, harakaat: harakaat || urdu, roman, explanation: [explanation, `Is mafhoom ko rozmarra ke faislon aur rawayye mein jagah dein.`], sourceInfo: 'Local Dictionary (0 Quota Used)', confidence: 'Built-in entry', local: true };
    [english, roman, urdu, harakaat].forEach((alias) => { if (alias) dictionary.set(normalize(alias), item); });
  };
  BUILTIN_ROWS.split('\n').map(s => s.trim()).filter(Boolean).forEach(addTerm);

  function getCache() { try { return JSON.parse(localStorage.getItem(KEYS.cache) || '{}'); } catch { return {}; } }
  function cacheResult(term, result) { const cache = getCache(); cache[normalize(term)] = { ...result, local: true, sourceInfo: 'Cached locally (0 Quota Used)' }; try { localStorage.setItem(KEYS.cache, JSON.stringify(cache)); } catch {} }
  function localLookup(term) {
    const key = normalize(term);
    if (dictionary.has(key)) return dictionary.get(key);
    const cached = getCache()[key];
    if (cached) return { ...cached, sourceInfo: 'Cached locally (0 Quota Used)', local: true };
    // Conservative speech correction: only return a confusable variant if it matches a known entry.
    const variants = new Set([key]);
    const swaps = [['س','ص'],['ص','س'],['ق','ك'],['ك','ق'],['ز','ذ'],['ذ','ز'],['ت','ط'],['ط','ت']];
    for (const [a,b] of swaps) if (key.includes(a)) variants.add(key.replaceAll(a,b));
    for (const candidate of variants) if (dictionary.has(candidate)) return { ...dictionary.get(candidate), sourceInfo: 'Local Dictionary · phonetic correction (0 Quota Used)', correctedFrom: term, local: true };
    return null;
  }

  function todayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function readQuota() {
    const today = todayKey();
    try { const saved = JSON.parse(localStorage.getItem(KEYS.quota) || 'null'); if (saved && saved.date === today) return { date: today, requests: Number(saved.requests)||0, inputTokens: Number(saved.inputTokens)||0, outputTokens: Number(saved.outputTokens)||0 }; } catch {}
    const fresh = { date: today, requests: 0, inputTokens: 0, outputTokens: 0 }; saveQuota(fresh); return fresh;
  }
  let quota = readQuota();
  function saveQuota(q) { try { localStorage.setItem(KEYS.quota, JSON.stringify(q)); } catch {} }
  function estimateTokens(text) { return Math.max(1, Math.ceil(String(text || '').length / 4)); }
  function recordApiCall(inputText, outputText) { quota.requests += 1; quota.inputTokens += estimateTokens(inputText); quota.outputTokens += estimateTokens(outputText); saveQuota(quota); renderQuota(); }
  function renderQuota() {
    const left = Math.max(0, DAILY_LIMIT - quota.requests);
    $('quotaBadge').textContent = `Quota: ${left.toLocaleString()} / ${DAILY_LIMIT.toLocaleString()} left`;
    $('quotaBadge').title = `${quota.requests} estimated requests used today`;
    $('quotaDetail').textContent = `${left.toLocaleString()} requests remaining`;
    $('requestsUsed').textContent = quota.requests.toLocaleString(); $('requestsLeft').textContent = left.toLocaleString();
    $('inputTokens').textContent = quota.inputTokens.toLocaleString(); $('outputTokens').textContent = quota.outputTokens.toLocaleString();
    $('totalTokens').textContent = (quota.inputTokens + quota.outputTokens).toLocaleString(); $('quotaDate').textContent = quota.date;
    $('quotaProgress').style.width = `${Math.min(100, quota.requests / DAILY_LIMIT * 100)}%`;
  }

  function escapeHTML(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => el.classList.remove('show'), 2400); }
  function setStatus(text) { $('statusText').textContent = text; }
  function setTranscript(text) { setStatus(text); }

  function renderHistory() {
    const bar = $('conceptBar'); bar.replaceChildren();
    if (!state.historyArray.length) { const empty = document.createElement('span'); empty.className = 'strip-empty'; empty.textContent = 'Your searched and spoken concepts will appear here.'; bar.append(empty); }
    state.historyArray.forEach((word, i) => {
      const pill = document.createElement('button'); pill.type = 'button'; pill.className = `concept-pill${i === state.currentIndex ? ' active' : ''}`;
      pill.textContent = `${i + 1}. ${word.source || word.english || word.roman}`; pill.title = `Show ${word.source || word.roman}`;
      pill.addEventListener('click', () => selectHistory(i)); bar.append(pill);
    });
    $('historyCount').textContent = `${state.historyArray.length} concept${state.historyArray.length === 1 ? '' : 's'}`;
    $('positionLabel').textContent = state.historyArray.length ? `${state.currentIndex + 1} / ${state.historyArray.length}` : '0 / 0';
    $('previousButton').disabled = state.currentIndex <= 0; $('nextButton').disabled = state.currentIndex < 0 || state.currentIndex >= state.historyArray.length - 1;
  }
  function selectHistory(index) {
    if (index < 0 || index >= state.historyArray.length) return;
    state.currentIndex = index; renderHistory(); renderConcept(state.historyArray[index]);
  }
  function addHistory(item) {
    const key = normalize(item.source || item.english || item.roman);
    const existing = state.historyArray.findIndex(x => normalize(x.source || x.english || x.roman) === key);
    if (existing >= 0) { state.historyArray[existing] = item; selectHistory(existing); }
    else { state.historyArray.push(item); selectHistory(state.historyArray.length - 1); }
  }
  function renderConcept(w) {
    $('romanWord').textContent = w.roman || w.transliteration || '—';
    $('urduWord').textContent = w.urdu || '—'; $('harakaatWord').textContent = w.harakaat || w.urdu || '—';
    $('englishWord').textContent = w.english || w.source || '—';
    const list = $('explanationList'); list.replaceChildren();
    const points = Array.isArray(w.explanation) ? w.explanation : String(w.explanation || '').split(/\n|•/).map(x => x.trim()).filter(Boolean);
    (points.length ? points : ['Is lafz ki wazahat abhi dastiyab nahin.']).slice(0,3).forEach(point => { const li = document.createElement('li'); li.textContent = point; list.append(li); });
    $('sourceTag').textContent = w.sourceInfo || 'AI result · cached for future zero-quota lookup';
    $('sourceTag').classList.toggle('local', !!w.local);
    document.title = `${w.roman || w.english || 'Minbar'} · Minbar Classroom`;
  }

  function detectLanguage(term, preferred) {
    if (/[\u0600-\u06FF]/.test(term)) return preferred === 'ar' ? 'ar' : 'ur';
    const local = localLookup(term);
    if (local) return preferred === 'roman' ? 'roman' : (local.sourceLang || preferred || 'en');
    if (preferred === 'roman') return 'roman';
    const lower = normalize(term);
    const romanMarkers = /(^|\s)(kya|kyun|kaise|hai|hain|tha|thi|the|aur|mein|mai|mera|meri|mere|tum|aap|yeh|woh|nahi|nahin|ko|se|ka|ki|ke|par|liye|wala|wali|walay|hota|hoti|karte|karo|karna|allah|rasool|deen|dil)(\s|$)|kh|gh|bh|ph|jh|chh|sh|zh|aa|ii|oo|ain/i;
    if (romanMarkers.test(lower)) return 'roman';
    return preferred || 'en';
  }
  function buildPrompt(term, lang) {
    return `You are the bilingual language engine for Minbar Classroom. Return ONLY valid JSON matching the schema. User input: ${JSON.stringify(term)}. Input language: ${lang}.\n\nSTRICT LINGUISTIC RULES:\nA) If input is Urdu or Arabic: identify the exact word the user said. Urdu field must be that word in readable Urdu script. harakaat must be the SAME exact Urdu word rendered in Arabic script with full appropriate Indo-Pak harakaat (zabar, zer, pesh, madd, jazm where linguistically valid); do not substitute a synonym. roman must be Roman Urdu transliteration of that same word. english must be its concise English meaning. explanation must contain 2 or 3 concise everyday Roman Urdu bullet strings.\nB) If input is English: find its closest exact Urdu/Islamic equivalent. Urdu field is that equivalent in Urdu script. harakaat is the SAME exact equivalent rendered with full Indo-Pak Arabic harakaat; do not translate it into a different Arabic synonym. roman is Roman Urdu for that equivalent. english must preserve the searched English word/meaning. explanation must contain 2 or 3 concise everyday Roman Urdu bullet strings.\nC) If input is Roman Urdu: interpret it as Roman Urdu where possible and follow rule A.\nD) Never output Arabic synonym in harakaat when it differs from Urdu. Never output Arabic as roman. Roman must always use Latin letters.\nE) Phonetic correction: resolve س/ص, ق/ك, ز/ذ, ت/ط only when context and lexical meaning strongly support one spelling. Do not silently invent a correction; preserve the likely intended word.\nF) If uncertain, be transparent in explanation and avoid fabricated vowel marks.\nReturn JSON fields: source, sourceLang, english, urdu, harakaat, roman, explanation (array of 2-3 strings).`;
  }
  function responseSchema() {
    return { type: 'OBJECT', properties: { source: {type:'STRING'}, sourceLang: {type:'STRING'}, english: {type:'STRING'}, urdu: {type:'STRING'}, harakaat: {type:'STRING'}, roman: {type:'STRING'}, explanation: {type:'ARRAY', items:{type:'STRING'}} }, required:['source','sourceLang','english','urdu','harakaat','roman','explanation'] };
  }
  async function askGemini(term, lang) {
    const key = localStorage.getItem(KEYS.api) || '';
    if (!key) { openSettings(); toast('Gemini API key required for dictionary misses'); return null; }
    if (quota.requests >= DAILY_LIMIT) { toast('Your local daily request allowance is exhausted'); return null; }
    const prompt = buildPrompt(term, lang);
    const payload = { systemInstruction: { parts: [{ text: 'Follow the linguistic rules exactly. Output JSON only.' }] }, contents: [{ role:'user', parts:[{text:prompt}] }], generationConfig: { responseMimeType:'application/json', responseSchema:responseSchema(), temperature:0.15, maxOutputTokens:700, thinkingConfig:{thinkingLevel:'MINIMAL'} } };
    const requestText = JSON.stringify(payload);
    setStatus('Calling Gemini…');
    let responseText = '';
    try {
      // Count the request before sending so even a network failure is reflected.
      recordApiCall(requestText, '');
      const res = await fetch(`${API_URL}?key=${encodeURIComponent(key)}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:requestText });
      const data = await res.json();
      responseText = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
      quota.outputTokens += estimateTokens(responseText || JSON.stringify(data.error || {})); saveQuota(quota); renderQuota();
      if (!res.ok) throw new Error(data.error?.message || `Gemini request failed (${res.status})`);
      const parsed = JSON.parse(responseText.replace(/```json|```/g,'').trim());
      const result = { ...parsed, source:term, sourceLang:lang, explanation:Array.isArray(parsed.explanation) ? parsed.explanation.slice(0,3) : [String(parsed.explanation || '')], sourceInfo:'Gemini fallback · cached locally', confidence:'AI-generated; review specialist terminology', local:false };
      cacheResult(term, result);
      return result;
    } catch (error) {
      setStatus(`AI fallback error: ${error.message}`); toast(error.message); return null;
    }
  }
  async function processTerm(term, preferredLang) {
    const cleaned = String(term || '').trim(); if (!cleaned) return;
    state.sourceLang = detectLanguage(cleaned, preferredLang || 'en');
    const local = localLookup(cleaned);
    if (local) {
      const result = { ...local, source: cleaned, sourceLang: state.sourceLang };
      addHistory(result); setStatus('Local dictionary · 0 quota used'); return;
    }
    setStatus('Not in local dictionary · checking AI');
    const result = await askGemini(cleaned, state.sourceLang);
    if (result) { addHistory(result); setStatus('Lesson ready · result cached locally'); }
    else setStatus('Local miss · add API key in Settings');
  }

  function initSpeech() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { setStatus('Speech recognition unavailable · use Chrome'); return; }
    state.recognition = new Recognition(); state.recognition.interimResults = true; state.recognition.continuous = false;
    state.recognition.onstart = () => { state.listening = true; setStatus('Listening…'); };
    state.recognition.onresult = (event) => {
      let finalText = '', interim = '';
      for (let i=event.resultIndex; i<event.results.length; i++) { if (event.results[i].isFinal) finalText += event.results[i][0].transcript; else interim += event.results[i][0].transcript; }
      if (interim) setStatus(`Hearing: ${interim}`);
      if (finalText.trim()) { stopListeningUI(); processTerm(finalText.trim(), state.sourceLang); }
    };
    state.recognition.onerror = (event) => { stopListeningUI(); setStatus(`Microphone: ${event.error}`); };
    state.recognition.onend = stopListeningUI;
  }
  function stopListeningUI() { state.listening = false; document.querySelectorAll('.voice-btn').forEach(b => b.classList.remove('listening')); }
  async function ensureMicrophone() {
    try { if (navigator.permissions?.query) { const p = await navigator.permissions.query({name:'microphone'}); if (p.state === 'granted') return true; } } catch {}
    if (!navigator.mediaDevices?.getUserMedia) { toast('Open Minbar using localhost in Chrome'); return false; }
    try { const stream = await navigator.mediaDevices.getUserMedia({audio:true}); stream.getTracks().forEach(t => t.stop()); return true; }
    catch { toast('Allow microphone access in Chrome site settings'); return false; }
  }
  async function startVoice(lang, id, sourceLang) {
    if (!state.recognition) { toast('Speech recognition needs Chrome'); return; }
    if (!(await ensureMicrophone())) return;
    if (state.listening) state.recognition.stop();
    state.sourceLang = sourceLang; state.recognition.lang = lang;
    try { stopListeningUI(); $(id).classList.add('listening'); state.recognition.start(); }
    catch { stopListeningUI(); toast('Mic could not start. Press once again.'); }
  }
  function speakCurrent() {
    const word = state.historyArray[state.currentIndex]; if (!word) return;
    if (!('speechSynthesis' in window)) { toast('Text-to-speech unavailable'); return; }
    const text = word.urdu || word.roman || word.english; const lang = /[\u0600-\u06FF]/.test(text) ? 'ur-PK' : 'en-IN';
    speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = lang; utterance.rate = .9;
    const voices = speechSynthesis.getVoices(); const prefix = lang.split('-')[0]; const voice = voices.find(v => v.lang.toLowerCase() === lang.toLowerCase()) || voices.find(v => v.lang.toLowerCase().startsWith(prefix)); if (voice) utterance.voice = voice; speechSynthesis.speak(utterance);
  }

  function openSettings() { $('apiKeyInput').value = localStorage.getItem(KEYS.api) || ''; $('settingsModal').hidden = false; renderQuota(); $('closeSettings').focus(); }
  function closeSettings() { $('settingsModal').hidden = true; $('settingsButton').focus(); }
  async function toggleFullscreen() {
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen(); }
    catch { toast('Fullscreen is not available in this browser'); }
  }
  function updateFullscreenButton() { const active = !!document.fullscreenElement; $('fullscreenToggle').textContent = active ? 'Exit full screen' : 'Enter full screen'; $('fullscreenToggle').setAttribute('aria-pressed', String(active)); }
  function bindEvents() {
    $('searchForm').addEventListener('submit', e => { e.preventDefault(); processTerm($('searchInput').value, 'en'); });
    $('settingsButton').addEventListener('click', openSettings); $('closeSettings').addEventListener('click', closeSettings);
    $('settingsModal').addEventListener('click', e => { if (e.target === $('settingsModal')) closeSettings(); });
    $('saveApiKey').addEventListener('click', () => { const key = $('apiKeyInput').value.trim(); if (!key) { toast('Paste a Gemini API key'); return; } localStorage.setItem(KEYS.api,key); toast('API key saved in this browser'); });
    $('fullscreenToggle').addEventListener('click', toggleFullscreen); document.addEventListener('fullscreenchange', updateFullscreenButton);
    $('resetQuota').addEventListener('click', () => { quota = {date:todayKey(),requests:0,inputTokens:0,outputTokens:0}; saveQuota(quota); renderQuota(); toast('Local quota counter reset'); });
    $('clearHistory').addEventListener('click', () => { state.historyArray = []; state.currentIndex = -1; try { localStorage.removeItem(KEYS.cache); } catch {} renderHistory(); renderConcept({roman:'Minbar Classroom',urdu:'منبر',harakaat:'مِنْبَرٌ',english:'Ready to teach',explanation:['English, Urdu ya Roman Urdu mein koi lafz search karein.','Local dictionary pehle check hogi; AI sirf zaroorat par chalega.'],sourceInfo:'History cleared'}); setStatus('History cleared'); toast('Session history and AI cache cleared'); });
    $('previousButton').addEventListener('click', () => selectHistory(state.currentIndex - 1)); $('nextButton').addEventListener('click', () => selectHistory(state.currentIndex + 1));
    $('speakButton').addEventListener('click', speakCurrent);
    $('micEnglish').addEventListener('click', () => startVoice('en-IN','micEnglish','en'));
    $('micRoman').addEventListener('click', () => startVoice('ur-PK','micRoman','roman'));
    $('micUrdu').addEventListener('click', () => startVoice('ur-PK','micUrdu','ur'));
    $('micArabic').addEventListener('click', () => startVoice('ar-SA','micArabic','ar'));
    document.addEventListener('keydown', e => {
      if (!$('settingsModal').hidden && e.key === 'Escape') { closeSettings(); return; }
      if (['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === '1') startVoice('ar-SA','micArabic','ar');
      if (e.key === '2') startVoice('ur-PK','micUrdu','ur');
      if (e.key === '3') startVoice('en-IN','micEnglish','en');
      if (e.key === 'ArrowRight') { e.preventDefault(); selectHistory(state.currentIndex + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); selectHistory(state.currentIndex - 1); }
    });
  }

  bindEvents(); initSpeech(); renderHistory(); renderQuota(); updateFullscreenButton();
  // Keep date rollover correct even if the page remains open overnight.
  setInterval(() => { const fresh = readQuota(); if (fresh.date !== quota.date) { quota = fresh; renderQuota(); } }, 60_000);
  // Make dictionary size visible in developer diagnostics without cluttering the teaching UI.
  console.info(`Minbar local dictionary ready: ${BUILTIN_ROWS.split('\n').filter(Boolean).length} built-in entries.`);
})();
