/* Net Kalkanım - Formüller
   Derslere göre dizilmiş, arama yapılabilen bir formül başvuru bölümü. İstenen formül "Tekrara ekle" ile not kartı olarak tekrar kutularına eklenir.
   - Hazır formüller (BUILTIN): herkeste görünür. Yeni formül eklemek için listeye bir satır eklemek yeterli.
   - Kişisel formüller: kullanıcı ekler (elle ya da Gemini ile), ayarlarla birlikte buluta yedeklenir (appState.formuller).
   - Favoriler (yıldız) cihaza özel tutulur. */
(function () {
  'use strict';

  /* ---------- Hazır formüller (herkeste) ----------
     { id: 'benzersiz-kısa-ad', ders: 'TYT MATEMATİK', baslik: 'Başlık', formul: 'Formül metni', kaynak: 'İsteğe bağlı: nereden geldiği' }
     ders, uygulamadaki ders adıyla aynı olmalı (TYT MATEMATİK, AYT FİZİK ...). */
  var BUILTIN = [
    { id: 'fz1', ders: 'AYT FİZİK', baslik: "Vektörler (Bileşke Büyüklüğü)", formul: "$R^2 = F_1^2 + F_2^2 + 2 F_1 F_2 \\cos\\alpha$" },
    { id: 'fz2', ders: 'AYT FİZİK', baslik: "Bağıl Hız", formul: "$\\vec{v}_{\\text{bağıl}} = \\vec{v}_{\\text{gözlenen}} - \\vec{v}_{\\text{gözlemci}}$" },
    { id: 'fz3', ders: 'AYT FİZİK', baslik: "Tork ve Denge", formul: "Tork: $\\tau = F \\cdot d \\cdot \\sin\\theta$\nKütle merkezi koordinatı: $x_{\\text{km}} = \\frac{\\sum m_i x_i}{\\sum m_i}$" },
    { id: 'fz4', ders: 'AYT FİZİK', baslik: "Basit Makineler", formul: "İş prensibi: $F \\cdot x_F = P \\cdot x_P$\nVida denklemi: $F \\cdot 2\\pi r = R \\cdot a$\nVerim: $\\text{Verim} = \\frac{W_{\\text{alınan}}}{W_{\\text{verilen}}}$" },
    { id: 'fz5', ders: 'AYT FİZİK', baslik: "Newton’un Hareket Yasaları", formul: "Net kuvvet: $F_{\\text{net}} = m \\cdot a$\nSürtünme kuvveti: $f_s = k \\cdot N$" },
    { id: 'fz6', ders: 'AYT FİZİK', baslik: "Bir Boyutta Sabit İvmeli Hareket", formul: "Son hız: $v = v_0 \\pm a t$\nYer değiştirme: $x = v_0 t \\pm \\frac{1}{2} a t^2$\nZamansız hız: $v^2 = v_0^2 \\pm 2 a x$" },
    { id: 'fz7', ders: 'AYT FİZİK', baslik: "Atışlar", formul: "Serbest düşme yüksekliği: $h = \\frac{1}{2} g t^2$\nEğik atış uçuş süresi: $t_{\\text{uçuş}} = \\frac{2 v_{0y}}{g}$\nMaksimum yükseklik: $h_{\\text{max}} = \\frac{v_{0y}^2}{2g}$\nYatay menzil: $x_{\\text{menzil}} = v_{0x} \\cdot t_{\\text{uçuş}}$" },
    { id: 'fz8', ders: 'AYT FİZİK', baslik: "İş, Güç ve Enerji", formul: "Mekanik iş: $W = F \\cdot \\Delta x \\cdot \\cos\\theta$\nÖteleme kinetik enerjisi: $E_k = \\frac{1}{2} m v^2$\nYer çekimi potansiyel enerjisi: $E_p = m g h$\nYay potansiyel enerjisi: $E_{\\text{yay}} = \\frac{1}{2} k x^2$\nGüç: $P = \\frac{W}{t}$" },
    { id: 'fz9', ders: 'AYT FİZİK', baslik: "İtme ve Momentum", formul: "İtme: $\\vec{I} = \\vec{F}_{\\text{ort}} \\cdot \\Delta t = \\Delta \\vec{P}$\nÇizgisel momentum: $\\vec{P} = m \\cdot \\vec{v}$\nMomentum korunumu: $\\vec{P}_{\\text{ilk}} = \\vec{P}_{\\text{son}}$\nEsnek çarpışmada hız korunumu: $\\vec{v}_1 + \\vec{v}_1' = \\vec{v}_2 + \\vec{v}_2'$" },
    { id: 'fz10', ders: 'AYT FİZİK', baslik: "Elektriksel Kuvvet ve Alan", formul: "Elektriksel kuvvet: $F = k \\frac{q_1 q_2}{d^2}$\nElektrik alan: $E = \\frac{F}{q} = k \\frac{q}{d^2}$" },
    { id: 'fz11', ders: 'AYT FİZİK', baslik: "Elektriksel Potansiyel ve İş", formul: "Elektriksel potansiyel: $V = k \\frac{q}{d}$\nElektriksel potansiyel enerji: $E_p = k \\frac{q_1 q_2}{d}$\nElektriksel iş: $W = q \\cdot \\Delta V$" },
    { id: 'fz12', ders: 'AYT FİZİK', baslik: "Paralel Levhalar ve Sığa", formul: "Levhalar arası elektrik alan: $E = \\frac{V}{d}$\nYüke etkiyen kuvvet: $F = \\frac{q V}{d}$\nKarşı levhaya çarpma kinetik enerjisi: $E_k = q \\cdot V$\nSığa (kapasite): $C = \\frac{Q}{V} = \\varepsilon_0 \\frac{A}{d}$\nSığaçta depolanan enerji: $E_{\\text{sığa}} = \\frac{1}{2} C V^2 = \\frac{Q^2}{2C}$" },
    { id: 'fz13', ders: 'AYT FİZİK', baslik: "Manyetik Alan (B)", formul: "Düz telin manyetik alanı: $B = \\frac{2 k i}{d}$\nÇember telin merkezindeki manyetik alan: $B = \\frac{2 k \\pi i}{r}$\nAkım makarasının (bobin) manyetik alanı: $B = \\frac{4 k \\pi N i}{L}$" },
    { id: 'fz14', ders: 'AYT FİZİK', baslik: "Manyetik Kuvvet ve Tork", formul: "Akım geçen tele etkiyen kuvvet: $F = B \\cdot i \\cdot l \\cdot \\sin\\alpha$\nHareketli yüke etkiyen kuvvet: $F = q \\cdot v \\cdot B \\cdot \\sin\\alpha$\nYörünge yarıçapı: $r = \\frac{m v}{q B}$\nAkım çerçevesine etkiyen tork: $\\tau = B \\cdot i \\cdot A \\cdot N$" },
    { id: 'fz15', ders: 'AYT FİZİK', baslik: "İndüksiyon ve Öz İndüksiyon", formul: "Manyetik akı: $\\Phi = B \\cdot A \\cdot \\cos\\alpha$\nİndüksiyon EMK'sı: $\\varepsilon = -\\frac{\\Delta \\Phi}{\\Delta t}$\nHareketli telde oluşan EMK: $\\varepsilon = B \\cdot v \\cdot l$\nBir ucu sabit dönen telde oluşan EMK: $\\varepsilon = \\frac{1}{2} B \\omega l^2$\nÖz indüksiyon EMK'sı: $\\varepsilon_{\\text{öz}} = -L \\frac{\\Delta i}{\\Delta t}$" },
    { id: 'fz16', ders: 'AYT FİZİK', baslik: "Alternatif Akım ve Transformatörler", formul: "Etkin gerilim ve akım: $V_{\\text{etkin}} = \\frac{V_{\\text{max}}}{\\sqrt{2}}$\n$i_{\\text{etkin}} = \\frac{i_{\\text{max}}}{\\sqrt{2}}$\nİndüktif reaktans (bobin) ve kapasitif reaktans (sığaç): $X_L = \\omega L = 2\\pi f L$\n$X_C = \\frac{1}{\\omega C} = \\frac{1}{2\\pi f C}$\nEmpedans (eşdeğer direnç): $Z = \\sqrt{R^2 + (X_L - X_C)^2}$\nRezonans şartı: $X_L = X_C \\implies Z = R$\nTransformatör gerilim oranı ve verim: $\\frac{V_p}{V_s} = \\frac{N_p}{N_s}$\n$\\text{Verim} = \\frac{V_s \\cdot i_s}{V_p \\cdot i_p}$" },
    { id: 'fz17', ders: 'AYT FİZİK', baslik: "Düzgün Çembersel Hareket", formul: "Periyot-frekans ilişkisi: $T \\cdot f = 1$\nAçısal hız ve çizgisel hız: $\\omega = \\frac{2\\pi}{T} = 2\\pi f$\n$v = \\omega \\cdot r = \\frac{2\\pi r}{T}$\nMerkezcil ivme ve merkezcil kuvvet: $a_m = \\frac{v^2}{r} = \\omega^2 r$\n$F_m = m \\frac{v^2}{r} = m \\omega^2 r$\nYatay viraj maksimum emniyetli hız: $v_{\\text{max}} = \\sqrt{k g r}$\nEğimli viraj emniyetli hız: $v = \\sqrt{g r \\tan\\alpha}$" },
    { id: 'fz18', ders: 'AYT FİZİK', baslik: "Dönme, Yuvarlanma ve Açısal Momentum", formul: "Eylemsizlik momenti: $I = \\sum m r^2$\nDönme kinetik enerjisi: $E_{\\text{dönme}} = \\frac{1}{2} I \\omega^2$\nDönerek öteleme toplam kinetik enerjisi: $E_{\\text{toplam}} = \\frac{1}{2} m v^2 + \\frac{1}{2} I \\omega^2$\nAçısal momentum ve net tork ilişkisi: $L = I \\cdot \\omega = m \\cdot v \\cdot r$\n$\\tau_{\\text{net}} = I \\cdot \\alpha = \\frac{\\Delta L}{\\Delta t}$" },
    { id: 'fz19', ders: 'AYT FİZİK', baslik: "Kütle Çekim ve Kepler Yasaları", formul: "Kütle çekim kuvveti ve çekim ivmesi: $F = G \\frac{m_1 m_2}{d^2}$\n$g = G \\frac{M}{r^2}$\nKütle çekim potansiyel enerjisi: $E_p = -G \\frac{M m}{r}$\nUydu toplam enerjisi ve bağlanma enerjisi: $E_{\\text{toplam}} = -G \\frac{M m}{2r}$\n$E_{\\text{bağlanma}} = +G \\frac{M m}{2r}$\nUydu yörünge hızı ve kurtulma hızı: $v_{\\text{yörünge}} = \\sqrt{\\frac{G M}{r}}$\n$v_{\\text{kurtulma}} = \\sqrt{\\frac{2 G M}{r}}$\nKepler periyotlar yasası: $\\frac{R_{\\text{ort}}^3}{T^2} = \\text{sabit}$" },
    { id: 'fz20', ders: 'AYT FİZİK', baslik: "Basit Harmonik Hareket", formul: "Konum, anlık hız ve maksimum hız: $x = r \\sin(\\omega t)$\n$v = \\omega \\sqrt{r^2 - x^2}$\n$v_{\\text{max}} = \\omega r$\nGeri çağırıcı kuvvet ve ivme: $F = -m \\omega^2 x \\; (F_{\\text{max}} = m \\omega^2 r)$\n$a = -\\omega^2 x \\; (a_{\\text{max}} = \\omega^2 r)$\nYay sarkacı periyodu: $T_{\\text{yay}} = 2\\pi \\sqrt{\\frac{m}{k}}$\nSeri yay: $\\frac{1}{k_{\\text{eş}}} = \\frac{1}{k_1} + \\frac{1}{k_2}$\nParalel yay: $k_{\\text{eş}} = k_1 + k_2$\nBasit sarkaç periyodu: $T_{\\text{sarkaç}} = 2\\pi \\sqrt{\\frac{L}{g}}$" },
    { id: 'fz21', ders: 'AYT FİZİK', baslik: "Su Dalgalarında Girişim (Yol Farkı)", formul: "Dalga katarı: $\\Delta s = n \\lambda$\nDüğüm çizgisi: $\\Delta s = \\left(n - \\frac{1}{2}\\right)\\lambda$" },
    { id: 'fz22', ders: 'AYT FİZİK', baslik: "Çift Yarıkta Girişim (Young)", formul: "Saçak genişliği: $\\Delta x = \\frac{L \\cdot \\lambda}{d \\cdot n}$\nAydınlık saçak: $\\Delta s = n \\lambda$\nKaranlık saçak: $\\Delta s = \\left(n - \\frac{1}{2}\\right)\\lambda$" },
    { id: 'fz23', ders: 'AYT FİZİK', baslik: "Tek Yarıkta Kırınım", formul: "Saçak genişliği: $\\Delta x = \\frac{L \\cdot \\lambda}{w \\cdot n}$\nAydınlık saçak: $\\Delta s = \\left(n + \\frac{1}{2}\\right)\\lambda$\nKaranlık saçak: $\\Delta s = n \\lambda$" },
    { id: 'fz24', ders: 'AYT FİZİK', baslik: "Doppler Olayı (Algılanan Frekans)", formul: "$f_{\\text{algılanan}} = f_{\\text{kaynak}} \\cdot \\frac{v \\pm v_{\\text{gözlemci}}}{v \\mp v_{\\text{kaynak}}}$" },
    { id: 'fz25', ders: 'AYT FİZİK', baslik: "Elektromanyetik Dalgalar", formul: "Işık hızı: $c = \\lambda \\cdot f$\nElektrik-manyetik alan oranı: $\\frac{E}{B} = c$" },
    { id: 'fz26', ders: 'AYT FİZİK', baslik: "Bohr Atom Modeli", formul: "Yörünge yarıçapı: $r_n = a_0 \\frac{n^2}{Z}$\nEnerji seviyeleri: $E_n = -13{,}6 \\frac{Z^2}{n^2}\\text{ eV}$\nAçısal momentum: $L_n = n \\frac{h}{2\\pi}$\nSalınan foton enerjisi: $E_{\\text{foton}} = E_{\\text{üst}} - E_{\\text{alt}} = \\frac{h c}{\\lambda}$" },
    { id: 'fz27', ders: 'AYT FİZİK', baslik: "Radyoaktivite ve Kara Cisim Işıması", formul: "Yarılanma sonrası kalan çekirdek: $N = N_0 \\left(\\frac{1}{2}\\right)^n$\nWien kayma yasası: $\\lambda_{\\text{max}} \\cdot T = \\text{sabit}$" },
    { id: 'fz28', ders: 'AYT FİZİK', baslik: "Fotoelektrik Olay", formul: "Foton enerjisi: $E_{\\text{foton}} = h \\cdot f = \\frac{h c}{\\lambda}$\nFotoelektrik denklemi: $E_{\\text{foton}} = E_{\\text{bağlanma}} + E_{k,\\text{max}}$\nEşik (bağlanma) enerjisi: $E_{\\text{bağlanma}} = h \\cdot f_0 = \\frac{h c}{\\lambda_0}$\nKesme gerilimi ilişkisi: $E_{k,\\text{max}} = e \\cdot V_{\\text{kesme}}$" },
    { id: 'fz29', ders: 'AYT FİZİK', baslik: "Compton Saçılması ve De Broglie", formul: "Enerji korunumu: $E_{\\text{gelen}} = E_{\\text{saçılan}} + E_{k,\\text{elektron}}$\nDalga boyu artışı: $\\Delta \\lambda = \\lambda' - \\lambda = \\frac{h}{m_e c}(1 - \\cos\\theta)$\nDe Broglie madde dalga boyu: $\\lambda = \\frac{h}{P} = \\frac{h}{m v}$" },
    { id: "mt1", ders: "AYT MATEMATİK", konu: "Çarpanlara Ayırma ve Özdeşlikler", baslik: "İki Kare Farkı", formul: "$a^2 - b^2 = (a - b)(a + b)$" },
    { id: "mt2", ders: "AYT MATEMATİK", konu: "Çarpanlara Ayırma ve Özdeşlikler", baslik: "Tam Kare Açılımları", formul: "$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$\nÜç terimli tam kare: $(a + b + c)^2 = a^2 + b^2 + c^2 + 2(ab + ac + bc)$" },
    { id: "mt3", ders: "AYT MATEMATİK", konu: "Çarpanlara Ayırma ve Özdeşlikler", baslik: "İki Küp Toplamı ve Farkı", formul: "$a^3 + b^3 = (a + b)(a^2 - ab + b^2)$\n$a^3 - b^3 = (a - b)(a^2 + ab + b^2)$" },
    { id: "mt4", ders: "AYT MATEMATİK", konu: "Çarpanlara Ayırma ve Özdeşlikler", baslik: "Küp Açılımları", formul: "$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$\n$= a^3 + b^3 + 3ab(a + b)$\n$(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$\n$= a^3 - b^3 - 3ab(a - b)$" },
    { id: "mt5", ders: "AYT MATEMATİK", konu: "Fonksiyonlar ve Dönüşümler", baslik: "Ortalama Değişim Hızı ([a, b] aralığında)", formul: "$m = \\frac{f(b) - f(a)}{b - a}$" },
    { id: "mt6", ders: "AYT MATEMATİK", konu: "Fonksiyonlar ve Dönüşümler", baslik: "Tek ve Çift Fonksiyon Şartları", formul: "Çift fonksiyon (y eksenine göre simetrik): $f(-x) = f(x)$\nTek fonksiyon (orijine göre simetrik): $f(-x) = -f(x)$" },
    { id: "mt7", ders: "AYT MATEMATİK", konu: "Fonksiyonlar ve Dönüşümler", baslik: "Bileşke ve Ters Fonksiyon", formul: "$(f \\circ g)(x) = f(g(x))$\nBileşkenin tersi: $(f \\circ g)^{-1}(x) = (g^{-1} \\circ f^{-1})(x)$" },
    { id: "mt8", ders: "AYT MATEMATİK", konu: "Fonksiyonlar ve Dönüşümler", baslik: "Doğrusal Fonksiyonun Tersi", formul: "$f(x) = ax + b \\implies f^{-1}(x) = \\frac{x - b}{a}$" },
    { id: "mt9", ders: "AYT MATEMATİK", konu: "Fonksiyonlar ve Dönüşümler", baslik: "Kesirli (Rasyonel) Fonksiyonun Tersi", formul: "$f(x) = \\frac{ax + b}{cx + d} \\implies f^{-1}(x) = \\frac{-dx + b}{cx - a}$" },
    { id: "mt10", ders: "AYT MATEMATİK", konu: "Fonksiyonlar ve Dönüşümler", baslik: "Grafik Öteleme ve Simetri", formul: "Düşey öteleme: $y = f(x) \\pm k$ (k birim yukarı / aşağı)\nYatay öteleme: $y = f(x \\mp k)$ (k birim sağa / sola)\nx eksenine göre simetri: $y = -f(x)$\ny eksenine göre simetri: $y = f(-x)$\nOrijine göre simetri: $y = -f(-x)$" },
    { id: "mt11", ders: "AYT MATEMATİK", konu: "Polinomlar", baslik: "Polinom Olma Şartı", formul: "$P(x) = a_n x^n + a_{n-1} x^{n-1} + \\dots + a_0$ ifadesinde tüm x üsleri doğal sayı olmalıdır ($n \\in \\mathbb{N}$)." },
    { id: "mt12", ders: "AYT MATEMATİK", konu: "Polinomlar", baslik: "Bölme Özdeşliği", formul: "$P(x) = B(x) \\cdot Q(x) + K(x)$ ve kalan derecesi şartı $\\text{der}[K(x)] < \\text{der}[B(x)]$" },
    { id: "mt13", ders: "AYT MATEMATİK", konu: "Polinomlar", baslik: "Kalan Bulma Kuralı", formul: "$P(x)$ polinomunun $(ax + b)$ ile bölümünden kalan $P\\left(-\\frac{b}{a}\\right)$ değeridir." },
    { id: "mt14", ders: "AYT MATEMATİK", konu: "Polinomlar", baslik: "Katsayılar Toplamı ve Sabit Terim", formul: "Katsayılar toplamı: $P(1)$\nSabit terim: $P(0)$" },
    { id: "mt15", ders: "AYT MATEMATİK", konu: "Polinomlar", baslik: "Çift ve Tek Dereceli Terimlerin Katsayıları Toplamı", formul: "Çift dereceli terimler toplamı: $\\frac{P(1) + P(-1)}{2}$\nTek dereceli terimler toplamı: $\\frac{P(1) - P(-1)}{2}$" },
    { id: "mt16", ders: "AYT MATEMATİK", konu: "Polinomlar", baslik: "Polinom Dereceleri (der[P] = m, der[Q] = n ve m > n için)", formul: "Toplama/çıkarma derecesi: $\\text{der}[P(x) \\pm Q(x)] = m$\nÇarpım ve bölüm derecesi: $\\text{der}[P(x) \\cdot Q(x)] = m + n$\n$\\text{der}\\left[\\frac{P(x)}{Q(x)}\\right] = m - n$\nKuvvet ve bileşke derecesi: $\\text{der}[P^k(x)] = k \\cdot m$\n$\\text{der}[P(x^k)] = k \\cdot m$\n$\\text{der}[P(Q(x))] = m \\cdot n$" },
    { id: "mt17", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Diskriminant (Δ) ve Kök Formülü", formul: "$ax^2 + bx + c = 0$ ($a \\neq 0$) için $\\Delta = b^2 - 4ac$\nKökler: $x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$" },
    { id: "mt18", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Diskriminant Kök Durumları", formul: "$\\Delta > 0$ ⇒ İki farklı reel kök vardır.\n$\\Delta = 0$ ⇒ Çakışık (eşit) iki reel kök vardır (ifade tam karedir).\n$\\Delta < 0$ ⇒ Reel kök yoktur (birbirinin eşleniği iki karmaşık kök vardır)." },
    { id: "mt19", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Kök-Katsayı İlişkileri (Vieta Formülleri)", formul: "Kökler toplamı: $x_1 + x_2 = -\\frac{b}{a}$\nKökler çarpımı: $x_1 \\cdot x_2 = \\frac{c}{a}$\nKökler farkı mutlak değeri: $\\vert{}x_1 - x_2\\vert{} = \\frac{\\sqrt{\\Delta}}{\\vert{}a\\vert{}}$" },
    { id: "mt20", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Kökleri Bilinen Denklemi Kurma", formul: "$x^2 - T x + Ç = 0$ ($T = x_1 + x_2$, $Ç = x_1 \\cdot x_2$)" },
    { id: "mt21", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Simetrik Kök Şartı (x₁ = −x₂)", formul: "$b = 0$ ve $\\frac{c}{a} < 0$" },
    { id: "mt22", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Karmaşık Sayılar (i² = −1)", formul: "Sanal birim kuvvetleri: $i^{4k} = 1, \\quad i^{4k+1} = i, \\quad i^{4k+2} = -1, \\quad i^{4k+3} = -i$\nEşlenik ve eşlenik çarpımı: $z = a + bi \\implies \\bar{z} = a - bi$\n$z \\cdot \\bar{z} = a^2 + b^2$" },
    { id: "mt23", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Eşitsizlikler", baslik: "İşaret Tablosu Kuralı", formul: "En sağdan baş katsayının (a) işaretiyle başlanır; tek katlı kökte işaret değişir, çift katlı kökte (tam kare çarpan) işaret değişmez." },
    { id: "mt24", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Eşitsizlikler", baslik: "Daimi Pozitif / Negatif Olma Şartları (∀x∈ℝ için ax² + bx + c)", formul: "Daimi pozitif ($> 0$): $a > 0$ ve $\\Delta < 0$\nDaimi negatif ($< 0$): $a < 0$ ve $\\Delta < 0$" },
    { id: "mt25", ders: "AYT MATEMATİK", konu: "Parabol (İkinci Dereceden Fonksiyonlar)", baslik: "Tepe Noktası Koordinatları T(r, k)", formul: "Simetri ekseni (apsis): $r = -\\frac{b}{2a} = \\frac{x_1 + x_2}{2}$\nTepe noktası ordinatı (en büyük / en küçük değer): $k = f(r) = \\frac{4ac - b^2}{4a}$" },
    { id: "mt26", ders: "AYT MATEMATİK", konu: "Parabol (İkinci Dereceden Fonksiyonlar)", baslik: "Parabol Denklemi Kurma", formul: "Tepe noktası biliniyorsa: $f(x) = a(x - r)^2 + k$\nx eksenini kestiği noktalar biliniyorsa: $f(x) = a(x - x_1)(x - x_2)$" },
    { id: "mt27", ders: "AYT MATEMATİK", konu: "Parabol (İkinci Dereceden Fonksiyonlar)", baslik: "Doğru ile Parabolün Durumu (ortak denklemin Δ değerine göre)", formul: "$\\Delta_{\\text{ortak}} > 0$ ⇒ İki farklı noktada kesişirler.\n$\\Delta_{\\text{ortak}} = 0$ ⇒ Doğru parabole teğettir.\n$\\Delta_{\\text{ortak}} < 0$ ⇒ Kesişmezler." },
    { id: "mt28", ders: "AYT MATEMATİK", konu: "Permütasyon, Kombinasyon, Binom ve Olasılık", baslik: "Permütasyon (Sıralama)", formul: "$P(n, r) = \\frac{n!}{(n - r)!}$\nTekrarlı permütasyon: $\\frac{n!}{n_1! \\cdot n_2! \\cdot \\dots \\cdot n_k!}$" },
    { id: "mt29", ders: "AYT MATEMATİK", konu: "Permütasyon, Kombinasyon, Binom ve Olasılık", baslik: "Kombinasyon (Seçme)", formul: "$C(n, r) = \\binom{n}{r} = \\frac{n!}{(n - r)! \\cdot r!}$" },
    { id: "mt30", ders: "AYT MATEMATİK", konu: "Permütasyon, Kombinasyon, Binom ve Olasılık", baslik: "Kombinasyon Özellikleri", formul: "$\\binom{n}{r} = \\binom{n}{n-r}$\nAlt kümeler toplamı: $\\binom{n}{0} + \\binom{n}{1} + \\dots + \\binom{n}{n} = 2^n$\nPascal özdeşliği: $\\binom{n}{r} + \\binom{n}{r+1} = \\binom{n+1}{r+1}$" },
    { id: "mt31", ders: "AYT MATEMATİK", konu: "Permütasyon, Kombinasyon, Binom ve Olasılık", baslik: "Binom Açılımı Genel Terim", formul: "$(x + y)^n$ açılımında baştan $(r + 1)$. terim: $T_{r+1} = \\binom{n}{r} \\cdot x^{n-r} \\cdot y^r$ (toplam terim sayısı $= n + 1$)" },
    { id: "mt32", ders: "AYT MATEMATİK", konu: "Permütasyon, Kombinasyon, Binom ve Olasılık", baslik: "Olasılık Kuralları", formul: "Olay olasılığı ve tümleyeni: $P(A) = \\frac{s(A)}{s(E)}$ ve $P(A) + P(A') = 1$\nBirleşim olasılığı: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$\nBağımsız olaylar: $P(A \\cap B) = P(A) \\cdot P(B)$\nKoşullu olasılık (B bilindiğinde A olasılığı): $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$" },
    { id: "mt33", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Derece - Radyan Dönüşümü", formul: "$\\frac{D}{180} = \\frac{R}{\\pi}$" },
    { id: "mt34", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Temel Özdeşlikler", formul: "Pisagor özdeşliği: $\\sin^2 x + \\cos^2 x = 1$\nTanjant ve kotanjant: $\\tan x = \\frac{\\sin x}{\\cos x}, \\quad \\cot x = \\frac{\\cos x}{\\sin x}$\n$\\tan x \\cdot \\cot x = 1$\nSekant ve kosekant: $\\sec x = \\frac{1}{\\cos x}, \\quad \\csc x = \\frac{1}{\\sin x}$\n$1 + \\tan^2 x = \\sec^2 x, \\quad 1 + \\cot^2 x = \\csc^2 x$" },
    { id: "mt35", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Bölge İşaretleri ve İndirgeme Kuralları", formul: "İşaret sırası (I, II, III, IV. bölgeler):\n$\\sin$: $(+, +, -, -)$\n$\\cos$: $(+, -, -, +)$\n$\\tan$ ve $\\cot$: $(+, -, +, -)$\n$\\pi$ ve $2\\pi$ kullanıldığında fonksiyon adı değişmez.\n$\\frac{\\pi}{2}$ ve $\\frac{3\\pi}{2}$ kullanıldığında isim değişir: $\\sin \\leftrightarrow \\cos, \\ \\tan \\leftrightarrow \\cot$\nTümler açı: $x + y = 90^\\circ \\implies \\sin x = \\cos y, \\ \\tan x = \\cot y$" },
    { id: "mt36", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Kosinüs ve Sinüs Teoremleri", formul: "ABC üçgeninde:\nKosinüs teoremi: $a^2 = b^2 + c^2 - 2bc \\cos A$\nSinüs teoremi: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$\nR: çevrel çember yarıçapı\nSinüslü alan formülü: $\\text{Alan}(ABC) = \\frac{1}{2} \\cdot b \\cdot c \\cdot \\sin A$" },
    { id: "mt37", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Toplam - Fark Formülleri", formul: "Sinüs: $\\sin(a \\pm b) = \\sin a \\cos b \\pm \\cos a \\sin b$\nKosinüs: $\\cos(a \\pm b) = \\cos a \\cos b \\mp \\sin a \\sin b$\nTanjant: $\\tan(a \\pm b) = \\frac{\\tan a \\pm \\tan b}{1 \\mp \\tan a \\tan b}$\nKotanjant: $\\cot(a \\pm b) = \\frac{\\cot a \\cot b \\mp 1}{\\cot b \\pm \\cot a}$" },
    { id: "mt38", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "İki Kat (Yarım) Açı Formülleri", formul: "Sinüs: $\\sin(2x) = 2 \\sin x \\cos x$\nKosinüs: $\\cos(2x) = \\cos^2 x - \\sin^2 x$\n$\\cos(2x) = 2\\cos^2 x - 1 = 1 - 2\\sin^2 x$\nTanjant: $\\tan(2x) = \\frac{2 \\tan x}{1 - \\tan^2 x}$" },
    { id: "mt39", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Periyot Formülleri", formul: "Fonksiyon: $f(x) = a \\cdot \\text{trig}^n(bx + c) + d$\n$\\sin$ ve $\\cos$, $n$ tek ise: $T = \\frac{2\\pi}{\\vert{}b\\vert{}}$\n$\\sin$ ve $\\cos$, $n$ çift ise: $T = \\frac{\\pi}{\\vert{}b\\vert{}}$\n$\\tan$ ve $\\cot$ ($n$ tek veya çift): $T = \\frac{\\pi}{\\vert{}b\\vert{}}$" },
    { id: "mt40", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Ters Trigonometrik Fonksiyonların Değer Aralıkları", formul: "$\\arcsin x \\in \\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$\n$\\arccos x \\in [0, \\pi]$\n$\\arctan x \\in \\left(-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right)$\n$\\operatorname{arccot} x \\in (0, \\pi)$" },
    { id: "mt41", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Trigonometrik Denklemler", formul: "$k \\in \\mathbb{Z}$ için:\nSinüs: $\\sin x = \\sin \\alpha \\implies$\n$x = \\alpha + 2k\\pi$ veya $x = (\\pi - \\alpha) + 2k\\pi$\nKosinüs: $\\cos x = \\cos \\alpha \\implies$\n$x = \\alpha + 2k\\pi$ veya $x = -\\alpha + 2k\\pi$\nTanjant: $\\tan x = \\tan \\alpha \\implies x = \\alpha + k\\pi$\nKotanjant: $\\cot x = \\cot \\alpha \\implies x = \\alpha + k\\pi$\nLineer denklem: $a \\sin x + b \\cos x = c$ çözümlü olması için $a^2 + b^2 \\ge c^2$ olmalıdır." },
    { id: "mt42", ders: "AYT MATEMATİK", konu: "Logaritma", baslik: "Tanım ve En Geniş Tanım Kümesi", formul: "$y = a^x \\iff x = \\log_a y$\nŞart: $a > 0, \\ a \\neq 1, \\ y > 0$" },
    { id: "mt43", ders: "AYT MATEMATİK", konu: "Logaritma", baslik: "Temel Özellikler ve Özel Tabanlar", formul: "Temel değerler: $\\log_a 1 = 0, \\quad \\log_a a = 1$\n$\\log_a(a^x) = x, \\quad a^{\\log_a x} = x$\nOnluk logaritma: $\\log_{10} x = \\log x$\nDoğal logaritma: $\\log_e x = \\ln x$, $e \\approx 2{,}718$" },
    { id: "mt44", ders: "AYT MATEMATİK", konu: "Logaritma", baslik: "Çarpım, Bölüm ve Kuvvet Kuralları", formul: "Çarpım: $\\log_a(x \\cdot y) = \\log_a x + \\log_a y$\nBölüm: $\\log_a\\left(\\frac{x}{y}\\right) = \\log_a x - \\log_a y$\nÜs başa iner: $\\log_a(x^n) = n \\cdot \\log_a x$\nTaban ve sayının üssü: $\\log_{a^m}(x^n) = \\frac{n}{m} \\log_a x$" },
    { id: "mt45", ders: "AYT MATEMATİK", konu: "Logaritma", baslik: "Taban Değiştirme ve Zincir Kuralı", formul: "Taban değiştirme: $\\log_a b = \\frac{\\log_c b}{\\log_c a}$\nÇarpmaya göre tersi: $\\log_a b = \\frac{1}{\\log_b a}$\nZincir kuralı: $\\log_a b \\cdot \\log_b c = \\log_a c$\nÜstteki logaritma yer değiştirme: $a^{\\log_b c} = c^{\\log_b a}$" },
    { id: "mt46", ders: "AYT MATEMATİK", konu: "Logaritma", baslik: "Logaritmik Eşitsizlikler", formul: "Eşitsizlik: $\\log_a f(x) > \\log_a g(x)$\n$a > 1$ ise (artan, yön değişmez): $f(x) > g(x) > 0$\n$0 < a < 1$ ise (azalan, yön değişir): $0 < f(x) < g(x)$" },
    { id: "mt47", ders: "AYT MATEMATİK", konu: "Diziler", baslik: "Genel Terim ve İlk n Terim Toplamı (Sₙ) İlişkisi", formul: "$a_1 = S_1$\n$n \\ge 2$ için: $a_n = S_n - S_{n-1}$" },
    { id: "mt48", ders: "AYT MATEMATİK", konu: "Diziler", baslik: "Sabit Dizi Şartı", formul: "$a_n = \\frac{an + b}{cn + d}$ sabit dizi ise: $\\frac{a}{c} = \\frac{b}{d}$" },
    { id: "mt49", ders: "AYT MATEMATİK", konu: "Diziler", baslik: "Aritmetik Dizi (Ortak Fark d)", formul: "Genel terim: $a_n = a_1 + (n - 1)d$\nİki terim arası: $a_n = a_p + (n - p)d$\nOrta terim: $a_n = \\frac{a_{n-k} + a_{n+k}}{2}$\nEşit uzaklık: $n + m = p + k \\implies a_n + a_m = a_p + a_k$\nİlk n terim toplamı: $S_n = \\frac{n}{2}(a_1 + a_n)$\n$S_n = \\frac{n}{2}[2a_1 + (n - 1)d]$" },
    { id: "mt50", ders: "AYT MATEMATİK", konu: "Diziler", baslik: "Geometrik Dizi (Ortak Çarpan r)", formul: "Genel terim: $a_n = a_1 \\cdot r^{n-1}$\nİki terim arası: $a_n = a_p \\cdot r^{n-p}$\nOrta terim: $a_n^2 = a_{n-k} \\cdot a_{n+k}$\nEşit uzaklık: $n + m = p + k \\implies a_n \\cdot a_m = a_p \\cdot a_k$\nİlk n terim toplamı: $S_n = a_1 \\cdot \\frac{1 - r^n}{1 - r}$ ($r \\neq 1$)" },
    { id: "mt51", ders: "AYT MATEMATİK", konu: "Diziler", baslik: "Özel Toplam Formülleri", formul: "Ardışık sayılar: $1 + 2 + 3 + \\dots + n = \\frac{n(n + 1)}{2}$\nArdışık kareler: $1^2 + 2^2 + 3^2 + \\dots + n^2 = \\frac{n(n + 1)(2n + 1)}{6}$" },
    { id: "mt52", ders: "AYT MATEMATİK", konu: "Limit ve Süreklilik", baslik: "Limitin Varlık Şartı", formul: "$\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = L$\n$\\iff \\lim_{x \\to a} f(x) = L$" },
    { id: "mt53", ders: "AYT MATEMATİK", konu: "Limit ve Süreklilik", baslik: "0/0 Belirsizliği Çözüm Yolları", formul: "Pay ve payda çarpanlarına ayrılır ya da köklü ifade varsa eşleniği ile çarpılır.\nL'Hôpital Kuralı: $\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f'(x)}{g'(x)}$" },
    { id: "mt54", ders: "AYT MATEMATİK", konu: "Limit ve Süreklilik", baslik: "Süreklilik Şartı", formul: "$x = a$ noktasında süreklilik için:\n$f(a)$ tanımlı olmalıdır.\n$\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = f(a)$ eşitliği sağlanmalıdır." },
    { id: "mt55", ders: "AYT MATEMATİK", konu: "Türev", baslik: "Türevin Limit Tanımı (Anlık Değişim Hızı)", formul: "$f'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}$\n$f'(a) = \\lim_{x \\to a} \\frac{f(x) - f(a)}{x - a}$" },
    { id: "mt56", ders: "AYT MATEMATİK", konu: "Türev", baslik: "Türevlenebilirlik Şartı", formul: "Bir noktada türev varsa fonksiyon o noktada kesinlikle süreklidir.\nSağdan ve soldan türevler eşit olmalıdır: $f'(a^-) = f'(a^+)$\nKırılma (sivri uç) noktalarında türev yoktur." },
    { id: "mt57", ders: "AYT MATEMATİK", konu: "Türev", baslik: "Temel Türev Alma Kuralları", formul: "Sabit ve kuvvet: $(c)' = 0, \\quad (x^n)' = n \\cdot x^{n-1}$\nKöklü: $(\\sqrt{x})' = \\frac{1}{2\\sqrt{x}}, \\quad (\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}}$\nÇarpım: $(f \\cdot g)' = f' \\cdot g + f \\cdot g'$\nBölüm: $\\left(\\frac{f}{g}\\right)' = \\frac{f' \\cdot g - f \\cdot g'}{g^2}$\nZincir kuralı: $(f \\circ g)'(x) = f'(g(x)) \\cdot g'(x)$\nKuvvet zinciri: $(u^n)' = n \\cdot u^{n-1} \\cdot u'$\nParametrik fonksiyon: $\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$\nTers fonksiyon: $f(a) = b \\implies (f^{-1})'(b) = \\frac{1}{f'(a)}$" },
    { id: "mt58", ders: "AYT MATEMATİK", konu: "Türev", baslik: "Türevin Geometrik Yorumu", formul: "$A(x_0, y_0)$ noktasında:\nTeğet eğimi: $m_{\\text{teğet}} = f'(x_0)$\nNormal eğimi: $m_{\\text{normal}} = -\\frac{1}{f'(x_0)}$\nTeğet doğrusu: $y - y_0 = f'(x_0)(x - x_0)$" },
    { id: "mt59", ders: "AYT MATEMATİK", konu: "Türev", baslik: "Artan - Azalanlık ve Ekstremum Noktaları", formul: "Artan aralık: $f'(x) > 0$\nAzalan aralık: $f'(x) < 0$\nYerel ekstremum (maksimum/minimum): türevin işaret değiştirdiği noktalardır.\nFonksiyon o noktada türevli ise: $f'(x_0) = 0$" },
    { id: "mt60", ders: "AYT MATEMATİK", konu: "Türev", baslik: "Türevin Fiziksel Yorumu", formul: "Konum: $s(t)$\nHız: $v(t) = s'(t)$\nİvme: $a(t) = v'(t) = s''(t)$" },
    { id: "mt61", ders: "AYT MATEMATİK", konu: "İntegral", baslik: "Belirsiz İntegral ve Diferansiyel İlişkisi", formul: "Tanım: $\\int f(x)\\,dx = F(x) + c \\iff F'(x) = f(x)$\n$d\\left(\\int f(x)\\,dx\\right) = f(x)\\,dx$\n$\\frac{d}{dx}\\left(\\int f(x)\\,dx\\right) = f(x)$\n$\\int d(f(x)) = f(x) + c$" },
    { id: "mt62", ders: "AYT MATEMATİK", konu: "İntegral", baslik: "Temel İntegral Kuralları", formul: "Sabit: $\\int a\\,dx = ax + c$\nKuvvet kuralı: $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + c$ ($n \\neq -1$)\nDoğrusal içli kuvvet: $\\int (ax + b)^n\\,dx = \\frac{(ax + b)^{n+1}}{a(n+1)} + c$" },
    { id: "mt63", ders: "AYT MATEMATİK", konu: "İntegral", baslik: "Değişken Değiştirme Yöntemi", formul: "$\\int f(g(x)) \\cdot g'(x)\\,dx$ integralinde $g(x) = u$ dönüşümü yapılır.\n$g'(x)\\,dx = du$ olur ve integral $\\int f(u)\\,du$ haline gelir." },
    { id: "mt64", ders: "AYT MATEMATİK", konu: "İntegral", baslik: "Belirli İntegral ve Özellikleri", formul: "Newton-Leibniz: $\\int_a^b f(x)\\,dx = F(b) - F(a)$\n$\\int_a^a f(x)\\,dx = 0$\n$\\int_a^b f(x)\\,dx = -\\int_b^a f(x)\\,dx$\n$\\int_a^b f(x)\\,dx = \\int_a^c f(x)\\,dx + \\int_c^b f(x)\\,dx$\n$[-a, a]$ aralığında, $f$ tek ise: $\\int_{-a}^a f(x)\\,dx = 0$\n$f$ çift ise: $\\int_{-a}^a f(x)\\,dx = 2\\int_0^a f(x)\\,dx$" },
    { id: "mt65", ders: "AYT MATEMATİK", konu: "İntegral", baslik: "İntegral ile Alan Hesabı ve Riemann Toplamı", formul: "$x$ ekseni ile sınırlı alan: $A = \\int_a^b \\vert{}f(x)\\vert{}\\,dx$\nEksen üstündeki bölgeler pozitif, altındakiler mutlak değerce alınır.\nİki eğri arasında kalan alan: $A = \\int_a^b [f(x) - g(x)]\\,dx$ ($f(x) \\ge g(x)$ için)\n$y$ ekseni ile sınırlı alan: $A = \\int_c^d \\vert{}f^{-1}(y)\\vert{}\\,dy$\nRiemann: $[a, b]$ aralığı $n$ eşit parçaya bölününce $\\Delta x = \\frac{b - a}{n}$" },
    { id: "km1", ders: "AYT KİMYA", konu: "Gazlar", baslik: "İdeal Gaz Yasası", formul: "$P \\cdot V = n \\cdot R \\cdot T$\n$R = \\frac{22{,}4}{273}$ veya $0{,}082 \\ \\text{L}\\cdot\\text{atm/mol}\\cdot\\text{K}$\nKelvin: $T = t^\\circ\\text{C} + 273$" },
    { id: "km2", ders: "AYT KİMYA", konu: "Gazlar", baslik: "Gaz Yoğunluğu Formülü", formul: "$P \\cdot M_A = d \\cdot R \\cdot T$\n$M_A$: mol kütlesi, $d$: özkütle" },
    { id: "km3", ders: "AYT KİMYA", konu: "Gazlar", baslik: "Genel Gaz Denklemi (İki Durum Karşılaştırma)", formul: "$\\frac{P_1 \\cdot V_1}{n_1 \\cdot T_1} = \\frac{P_2 \\cdot V_2}{n_2 \\cdot T_2}$" },
    { id: "km4", ders: "AYT KİMYA", konu: "Gazlar", baslik: "Tepkime Vermeyen Gazların Karıştırılması", formul: "$P_{\\text{son}} \\cdot V_{\\text{son}} = P_1 \\cdot V_1 + P_2 \\cdot V_2 + \\dots$\nSıcaklık sabitken geçerlidir." },
    { id: "km5", ders: "AYT KİMYA", konu: "Gazlar", baslik: "Kısmi Basınç ve Mol Kesri", formul: "Kısmi basınç: $P_A = P_{\\text{toplam}} \\cdot X_A$\nMol kesri: $X_A = \\frac{n_A}{n_{\\text{toplam}}}$" },
    { id: "km6", ders: "AYT KİMYA", konu: "Gazlar", baslik: "Su Üstünde Toplanan Gazlar", formul: "$P_{\\text{toplam}} = P_{\\text{gaz}} + P_{\\text{su buharı}}$" },
    { id: "km7", ders: "AYT KİMYA", konu: "Gazlar", baslik: "Graham Difüzyon / Efüzyon Yasası", formul: "Sabit sıcaklıkta: $\\frac{v_1}{v_2} = \\frac{t_2}{t_1} = \\sqrt{\\frac{M_{A2}}{M_{A1}}} = \\sqrt{\\frac{d_2}{d_1}}$\nFarklı sıcaklıklarda: $\\frac{v_1}{v_2} = \\sqrt{\\frac{M_{A2} \\cdot T_1}{M_{A1} \\cdot T_2}}$" },
    { id: "km8", ders: "AYT KİMYA", konu: "Gazlar", baslik: "Ortalama Kinetik Enerji", formul: "$E_{k,\\text{ort}} = \\frac{3}{2} k \\cdot T$\nYalnızca mutlak sıcaklığa bağlıdır." },
    { id: "km9", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "Molarite (Molar Derişim)", formul: "$M = \\frac{n}{V}$\n$n$: çözünen molü, $V$: çözelti hacmi (L)" },
    { id: "km10", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "Yoğunluk ve Kütlece Yüzdeden Molarite", formul: "$M = \\frac{d \\cdot \\% \\cdot 10}{M_A}$" },
    { id: "km11", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "Molalite (Molal Derişim)", formul: "$m = \\frac{n_{\\text{çözünen}}}{m_{\\text{çözücü (kg)}}}$" },
    { id: "km12", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "Kütlece Yüzde Derişim", formul: "$\\%C = \\frac{m_{\\text{çözünen}}}{m_{\\text{çözelti}}} \\cdot 100$" },
    { id: "km13", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "ppm (Milyonda Bir Kısım)", formul: "$\\text{ppm} = \\frac{m_{\\text{çözünen (mg)}}}{m_{\\text{çözelti (kg)}}}$\n$\\text{ppm} = \\frac{m_{\\text{çözünen}}}{m_{\\text{çözelti}}} \\cdot 10^6$" },
    { id: "km14", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "Çözelti Seyreltme, Deriştirme ve Karıştırma", formul: "Su ekleme veya buharlaştırma: $M_1 \\cdot V_1 = M_2 \\cdot V_2$\nAynı tür çözeltileri karıştırma: $M_{\\text{son}} \\cdot V_{\\text{son}} = M_1 \\cdot V_1 + M_2 \\cdot V_2 + \\dots$" },
    { id: "km15", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "Koligatif Özellikler", formul: "Raoult Yasası (uçucu olmayan katı): $P_{\\text{çözelti}} = P^0_{\\text{çözücü}} \\cdot X_{\\text{çözücü}}$\nİki uçucu sıvı karışımı: $P_{\\text{toplam}} = P^0_A \\cdot X_A + P^0_B \\cdot X_B$\nKaynama noktası yükselmesi: $\\Delta T_k = K_k \\cdot m \\cdot i$\nDonma noktası alçalması: $\\Delta T_d = -K_d \\cdot m \\cdot i$\ni: suya verilen toplam iyon/tanecik sayısı" },
    { id: "km16", ders: "AYT KİMYA", konu: "Sıvı Çözeltiler ve Çözünürlük", baslik: "Çözünürlük Orantısı", formul: "$\\text{Çözünürlük} = \\frac{m_{\\text{çözünen (g)}}}{100 \\ \\text{g su}}$" },
    { id: "km17", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Enerji", baslik: "Standart Oluşum Entalpileri ile Tepkime Entalpisi", formul: "$\\Delta H^\\circ_{\\text{tepkime}} = \\sum n \\cdot \\Delta H^\\circ_{\\text{oluşum (ürünler)}} - \\sum n \\cdot \\Delta H^\\circ_{\\text{oluşum (girenler)}}$\nn: tepkime denklemindeki mol katsayısı." },
    { id: "km18", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Enerji", baslik: "Bağ Enerjileri ile Tepkime Entalpisi", formul: "$\\Delta H_{\\text{tepkime}} = \\sum n \\cdot \\Delta H_{\\text{kırılan bağlar (girenler)}} - \\sum n \\cdot \\Delta H_{\\text{oluşan bağlar (ürünler)}}$\nn: bağ sayısı (örneğin CH₄'te 4 tane C–H bağı vardır, 4 ile çarpılır)." },
    { id: "km19", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Enerji", baslik: "Hess Yasası Kuralları", formul: "Tepkime ters çevrilirse $\\Delta H$ işaret değiştirir.\nTepkime $n$ ile çarpılırsa $\\Delta H$ değeri $n$ ile çarpılır.\nTepkimeler toplanırsa $\\Delta H$ değerleri toplanır." },
    { id: "km20", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Hız", baslik: "Ortalama Harcanma ve Oluşma Hızı", formul: "$r = \\pm \\frac{\\Delta C}{\\Delta t}$\n$aA + bB \\to cC$ tepkimesinde:\n$-\\frac{r_A}{a} = -\\frac{r_B}{b} = +\\frac{r_C}{c}$" },
    { id: "km21", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Hız", baslik: "Hız Bağıntısı (Denklemi)", formul: "$r = k \\cdot [A]^x \\cdot [B]^y$\nYalnızca gazlar ve sulu çözeltiler yazılır; tepkime derecesi $= x + y$" },
    { id: "km22", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Hız", baslik: "Aktifleşme Enerjisi ve Entalpi İlişkisi", formul: "$\\Delta H = E_{ai} - E_{ag}$\n$E_{ai}$: ileri aktifleşme enerjisi, $E_{ag}$: geri aktifleşme enerjisi" },
    { id: "km23", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Denge", baslik: "Derişimler Cinsinden Denge Sabiti (Kc)", formul: "$aA(g) + bB(g) \\rightleftharpoons cC(g) + dD(g)$ için:\n$K_c = \\frac{[C]^c \\cdot [D]^d}{[A]^a \\cdot [B]^b} = \\frac{k_i}{k_g}$\nBağıntıya yalnızca gazlar (g) ve sulu çözeltiler (suda) yazılır; katılar (k) ve saf sıvılar (s) yazılmaz." },
    { id: "km24", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Denge", baslik: "Kısmi Basınçlar Cinsinden Denge Sabiti (Kp)", formul: "$K_p = \\frac{P_C^c \\cdot P_D^d}{P_A^a \\cdot P_B^b}$" },
    { id: "km25", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Denge", baslik: "Kp ve Kc İlişkisi", formul: "$K_p = K_c \\cdot (R \\cdot T)^{\\Delta n}$\n$\\Delta n = n_{\\text{ürün (gaz)}} - n_{\\text{giren (gaz)}}$" },
    { id: "km26", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Denge", baslik: "Denge Kesri (Qc) Yorumu", formul: "$Q_c = K_c$: sistem dengede\n$Q_c < K_c$: denge ürünlere kayar\n$Q_c > K_c$: denge girenlere kayar" },
    { id: "km27", ders: "AYT KİMYA", konu: "Kimyasal Tepkimelerde Denge", baslik: "Denge Sabiti Manipülasyonu", formul: "Tepkime ters çevrilirse: $K^\\prime = \\frac{1}{K}$\nTepkime $n$ ile çarpılırsa: $K^\\prime = K^n$\nTepkimeler toplanırsa: $K_{\\text{net}} = K_1 \\cdot K_2$" },
    { id: "km28", ders: "AYT KİMYA", konu: "Sulu Çözeltilerde Asit-Baz Dengesi", baslik: "Suyun Otoiyonizasyon Sabiti", formul: "25°C: $K_{\\text{su}} = [H^+] \\cdot [OH^-] = 10^{-14}$" },
    { id: "km29", ders: "AYT KİMYA", konu: "Sulu Çözeltilerde Asit-Baz Dengesi", baslik: "pH ve pOH Formülleri", formul: "25°C için:\n$\\text{pH} = -\\log[H^+]$\n$\\text{pOH} = -\\log[OH^-]$\n$\\text{pH} + \\text{pOH} = 14$" },
    { id: "km30", ders: "AYT KİMYA", konu: "Sulu Çözeltilerde Asit-Baz Dengesi", baslik: "Zayıf Asit ve Baz Denge Sabitleri", formul: "Asitlik sabiti: $K_a = \\frac{[H^+] \\cdot [A^-]}{[HA]}$\nBazlık sabiti: $K_b = \\frac{[BH^+] \\cdot [OH^-]}{[B]}$\nEşlenik çift (25°C): $K_a \\cdot K_b = K_{\\text{su}} = 10^{-14}$" },
    { id: "km31", ders: "AYT KİMYA", konu: "Sulu Çözeltilerde Asit-Baz Dengesi", baslik: "İyonlaşma Yüzdesi", formul: "$\\% \\ \\text{İyonlaşma} = \\frac{\\text{İyonlaşan derişim}}{\\text{Başlangıç derişimi}} \\cdot 100$" },
    { id: "km32", ders: "AYT KİMYA", konu: "Sulu Çözeltilerde Asit-Baz Dengesi", baslik: "Tampon Çözelti Formülü", formul: "Asidik tampon: $[H^+] = K_a \\cdot \\frac{n_{\\text{asit}}}{n_{\\text{tuz}}}$\nBazik tampon: $[OH^-] = K_b \\cdot \\frac{n_{\\text{baz}}}{n_{\\text{tuz}}}$" },
    { id: "km33", ders: "AYT KİMYA", konu: "Sulu Çözeltilerde Asit-Baz Dengesi", baslik: "Titrasyon ve Nötralleşme", formul: "Tam nötralleşme (eşdeğerlik noktası):\n$M_{\\text{asit}} \\cdot V_{\\text{asit}} \\cdot z_{\\text{asit}} = M_{\\text{baz}} \\cdot V_{\\text{baz}} \\cdot z_{\\text{baz}}$\nz: tesir değerliği\nKısmi nötralleşme: $M_{\\text{son}} = \\frac{\\vert{}n_{H^+} - n_{OH^-}\\vert{}}{V_{\\text{toplam}}}$" },
    { id: "km34", ders: "AYT KİMYA", konu: "Çözünürlük Dengesi (Kçç)", baslik: "Çözünürlük Çarpımı İfadesi", formul: "$X_aY_b(k) \\rightleftharpoons aX^{b+}(suda) + bY^{a-}(suda)$\n$K_{çç} = [X^{b+}]^a \\cdot [Y^{a-}]^b$\nMolar çözünürlük $s$ ise: $K_{çç} = (a \\cdot s)^a \\cdot (b \\cdot s)^b$" },
    { id: "km35", ders: "AYT KİMYA", konu: "Çözünürlük Dengesi (Kçç)", baslik: "Çökelme Şartı (Qçç Karşılaştırması)", formul: "$Q_{çç} < K_{çç}$: doymamış, çökme yok\n$Q_{çç} = K_{çç}$: doygun, sınırda\n$Q_{çç} > K_{çç}$: aşırı doygun, çökelme olur" },
    { id: "km36", ders: "AYT KİMYA", konu: "Kimya ve Elektrik", baslik: "Standart Hücre (Pil) Potansiyeli", formul: "$E^\\circ_{\\text{pil}} = E^\\circ_{\\text{yükseltgenme (anot)}} + E^\\circ_{\\text{indirgenme (katot)}}$" },
    { id: "km37", ders: "AYT KİMYA", konu: "Kimya ve Elektrik", baslik: "Nernst Eşitliği (25°C, Standart Dışı Derişimler)", formul: "$E_{\\text{pil}} = E^\\circ_{\\text{pil}} - \\frac{0{,}0592}{n} \\log Q$\n$Q = \\frac{[\\text{Anot}]^a}{[\\text{Katot}]^b}$\nn: devreden geçen elektron sayısı. Sorularda genellikle 0,0592 ≈ 0,06 alınır." },
    { id: "km38", ders: "AYT KİMYA", konu: "Kimya ve Elektrik", baslik: "Faraday Elektroliz Yasaları", formul: "Elektrik yükü: $Q = I \\cdot t$\n$I$: akım (Amper), $t$: süre (saniye)\nElektron mol sayısı: $n_{e^-} = \\frac{Q}{96500} = \\frac{I \\cdot t}{96500}$\n$1 \\ \\text{Faraday} = 1 \\ \\text{mol} \\ e^- \\approx 96500 \\ \\text{Coulomb}$\nMadde kütlesi: $m = \\frac{I \\cdot t \\cdot M_A}{96500 \\cdot z}$\nz: maddenin tesir değerliği" },
    { id: "km39", ders: "AYT KİMYA", konu: "Organik Kimya Genel Formülleri", baslik: "Hibritleşme Türü Bulma", formul: "Doğrultu sayısı: $\\sigma$ bağı sayısı + ortaklanmamış $e^-$ çifti\n$4 \\to sp^3, \\quad 3 \\to sp^2, \\quad 2 \\to sp$" },
    { id: "km40", ders: "AYT KİMYA", konu: "Organik Kimya Genel Formülleri", baslik: "Hidrokarbon Genel Formülleri", formul: "Açık zincirli, tek fonksiyonel gruplu:\nAlkanlar: $C_n H_{2n+2}$\nSikloalkanlar ve Alkenler: $C_n H_{2n}$\nAlkinler ve Alkadienler: $C_n H_{2n-2}$" },
    { id: "km41", ders: "AYT KİMYA", konu: "Organik Kimya Genel Formülleri", baslik: "Oksijenli Fonksiyonel Grup Genel Formülleri", formul: "Doymuş, tek gruplu:\nMonoalkoller ve Eterler: $C_n H_{2n+2} O$\nAldehitler ve Ketonlar: $C_n H_{2n} O$\nMonokarboksilik Asitler ve Esterler: $C_n H_{2n} O_2$" },
    { id: "tf1", ders: "TYT FİZİK", konu: "Madde ve Özellikleri", baslik: "Özkütle (Yoğunluk)", formul: "$d = \\frac{m}{V}$\n$d$: özkütle, $m$: kütle, $V$: hacim.\nSabit sıcaklıkta madde miktarı artsa bile saf bir maddenin özkütlesi değişmez." },
    { id: "tf2", ders: "TYT FİZİK", konu: "Madde ve Özellikleri", baslik: "Karışımların Özkütlesi (Genel Formül)", formul: "$d_{\\text{karışım}} = \\frac{m_1 + m_2 + \\dots}{V_1 + V_2 + \\dots}$\nBirbiriyle homojen karışan sıvıların toplam kütlesi toplam hacmine bölünür." },
    { id: "tf3", ders: "TYT FİZİK", konu: "Madde ve Özellikleri", baslik: "Eşit Hacimli Karışım Özkütlesi", formul: "$d_{\\text{karışım}} = \\frac{d_1 + d_2}{2}$\nHacimler eşitse özkütlelerin aritmetik ortalaması alınır." },
    { id: "tf4", ders: "TYT FİZİK", konu: "Madde ve Özellikleri", baslik: "Eşit Kütleli Karışım Özkütlesi", formul: "$d_{\\text{karışım}} = \\frac{2 \\cdot d_1 \\cdot d_2}{d_1 + d_2}$\nKütleler eşitse özkütlelerin harmonik ortalaması alınır." },
    { id: "tf5", ders: "TYT FİZİK", konu: "Madde ve Özellikleri", baslik: "Dayanıklılık", formul: "$\\text{Dayanıklılık} \\propto \\frac{\\text{Kesit Alanı}}{\\text{Hacim}}$\nTabanından yukarı düzgün yükselen katılarda $\\text{Dayanıklılık} \\propto \\frac{1}{h}$ olur.\nYüksekliği artan cismin kendi ağırlığına karşı dayanıklılığı azalır." },
    { id: "tf6", ders: "TYT FİZİK", konu: "Sıvıların Kaldırma Kuvveti", baslik: "Kaldırma Kuvveti (Arşimet Prensibi)", formul: "$F_k = V_{\\text{batan}} \\cdot d_{\\text{sıvı}} \\cdot g$\n$V_{\\text{batan}}$: cismin sıvı içindeki hacmi, $d_{\\text{sıvı}}$: sıvının özkütlesi, $g$: yer çekimi ivmesi.\nKaldırma kuvvetinin yönü her zaman yukarı doğrudur." },
    { id: "tf7", ders: "TYT FİZİK", konu: "Sıvıların Kaldırma Kuvveti", baslik: "Yüzen ve Askıda Kalan Cisimlerde Denge", formul: "$F_k = G_{\\text{cisim}}$\n$G_{\\text{cisim}} = m \\cdot g$: cismin ağırlığı.\nCismin özkütlesi sıvıdan küçükse yüzer, eşitse askıda kalır; her iki durumda da kaldırma kuvveti ağırlığa eşittir." },
    { id: "tf8", ders: "TYT FİZİK", konu: "Sıvıların Kaldırma Kuvveti", baslik: "Dibe Batan Cisimlerde Denge", formul: "$F_k + N = G_{\\text{cisim}}$\n$N$: kap tabanının cisme uyguladığı tepki kuvveti.\nCismin özkütlesi sıvıdan büyükse dibe batar ve $F_k < G_{\\text{cisim}}$ olur." },
    { id: "tf9", ders: "TYT FİZİK", konu: "Sıvıların Kaldırma Kuvveti", baslik: "Taşırma Kaplarında Ağırlaşma", formul: "$\\Delta G = G_{\\text{giren}} - G_{\\text{taşan}}$\nTaşma seviyesine kadar dolu kaplarda $G_{\\text{taşan}} = F_k$ olur.\nYüzen ve askıda kalan cisimler kabı ağırlaştırmaz; yalnızca dibe batanlar ağırlaştırır." },
    { id: "tf10", ders: "TYT FİZİK", konu: "Basınç", baslik: "Katı Basıncı", formul: "$P = \\frac{F}{S}$\n$P$: basınç, $F$: yüzeye dik kuvvet (veya cismin ağırlığı), $S$: temas yüzey alanı." },
    { id: "tf11", ders: "TYT FİZİK", konu: "Basınç", baslik: "Düzgün Geometrik Katıların Basıncı", formul: "$P = h \\cdot d \\cdot g$\nKüp, prizma ve silindir gibi katılarda kullanılır. $h$: yükseklik, $d$: katının özkütlesi." },
    { id: "tf12", ders: "TYT FİZİK", konu: "Basınç", baslik: "Durgun Sıvı Basıncı", formul: "$P = h \\cdot d_{\\text{sıvı}} \\cdot g$\n$h$: noktanın sıvının açık yüzeyine dik derinliği.\nKabın şekline veya sıvı miktarına bağlı değildir." },
    { id: "tf13", ders: "TYT FİZİK", konu: "Basınç", baslik: "Sıvı Basınç Kuvveti", formul: "$F = h_{\\text{ort}} \\cdot d_{\\text{sıvı}} \\cdot g \\cdot S$\n$S$: yüzey alanı, $h_{\\text{ort}}$: yüzeyin orta noktasının derinliği.\nKap tabanı için $h_{\\text{ort}} = h$, yan yüzey için $h_{\\text{ort}} = \\frac{h}{2}$ alınır." },
    { id: "tf14", ders: "TYT FİZİK", konu: "Basınç", baslik: "Pascal Prensibi (Su Cenderesi)", formul: "$\\frac{F_1}{S_1} = \\frac{F_2}{S_2}$\nSıvılar üzerlerine uygulanan basıncı her yöne aynen iletir.\nPistonlar arasında $h$ seviye farkı varsa:\n$\\frac{F_1}{S_1} = \\frac{F_2}{S_2} + h \\cdot d_{\\text{sıvı}} \\cdot g$" },
    { id: "tf15", ders: "TYT FİZİK", konu: "Basınç", baslik: "Açık Hava Basıncı (Torricelli Deneyi)", formul: "$P_0 = h_{\\text{Hg}} \\cdot d_{\\text{Hg}} \\cdot g$\nDeniz seviyesinde $P_0 = 76 \\ \\text{cmHg}$.\nCam borunun kalınlığına veya eğik durmasına bağlı değildir." },
    { id: "tf16", ders: "TYT FİZİK", konu: "Basınç", baslik: "Kapalı Kaptaki Gaz Basıncı (Boyle-Mariotte)", formul: "$P_1 \\cdot V_1 = P_2 \\cdot V_2$\nSıcaklık ve gaz miktarı sabitken basınç ile hacim ters orantılıdır." },
    { id: "tf17", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Termometre Dönüşüm Formülü", formul: "$\\frac{C}{100} = \\frac{F - 32}{180} = \\frac{K - 273}{100} = \\frac{X - \\text{DN}}{\\text{KN} - \\text{DN}}$\n$\\text{DN}$: donma noktası, $\\text{KN}$: kaynama noktası.\nKısaca: $K = C + 273$" },
    { id: "tf18", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Hal Değişimi Yokken Alınan/Verilen Isı", formul: "$Q = m \\cdot c \\cdot \\Delta T$\n$c$: özısı (ayırt edicidir), $\\Delta T = T_{\\text{son}} - T_{\\text{ilk}}$" },
    { id: "tf19", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Isı Sığası (Kapasitesi)", formul: "$C = m \\cdot c$\nSıcaklığı $1^\\circ\\text{C}$ artırmak için gereken ısıdır; madde miktarına bağlı olduğu için ayırt edici değildir." },
    { id: "tf20", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Hal Değişim Isısı (Sıcaklık Sabitken)", formul: "$Q = m \\cdot L$\n$L$: hal değişim ısısı (erime için $L_e$, buharlaşma için $L_b$).\nHal değişimi süresince saf maddenin sıcaklığı sabit kalır." },
    { id: "tf21", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Isıl Denge ve Denge Sıcaklığı", formul: "$Q_{\\text{alınan}} = Q_{\\text{verilen}}$\n$T_{\\text{denge}} = \\frac{m_1 \\cdot c_1 \\cdot T_1 + m_2 \\cdot c_2 \\cdot T_2}{m_1 \\cdot c_1 + m_2 \\cdot c_2}$\nYalnızca hal değişimi gerçekleşmiyorsa kullanılır." },
    { id: "tf22", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Isı İletim Hızı", formul: "$\\frac{\\Delta Q}{\\Delta t} = k \\cdot A \\cdot \\frac{\\Delta T}{\\Delta x}$\n$k$: ısı iletim katsayısı, $A$: yüzey alanı, $\\Delta T$: sıcaklık farkı, $\\Delta x$: kalınlık." },
    { id: "tf23", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Boyca Genleşme (Uzama)", formul: "$\\Delta L = L_0 \\cdot \\lambda \\cdot \\Delta T$\n$L_0$: ilk boy, $\\lambda$: boyca uzama katsayısı." },
    { id: "tf24", ders: "TYT FİZİK", konu: "Isı, Sıcaklık ve Genleşme", baslik: "Yüzeyce ve Hacimce Genleşme", formul: "$\\Delta S = S_0 \\cdot 2\\lambda \\cdot \\Delta T$\n$\\Delta V = V_0 \\cdot 3\\lambda \\cdot \\Delta T$\n$3\\lambda = \\alpha$: hacimce genleşme katsayısı." },
    { id: "tf25", ders: "TYT FİZİK", konu: "Hareket ve Kuvvet", baslik: "Sabit Hızlı Hareket (Yol Formülü)", formul: "$x = v \\cdot t$\n$x$: alınan yol, $v$: sabit hız, $t$: süre." },
    { id: "tf26", ders: "TYT FİZİK", konu: "Hareket ve Kuvvet", baslik: "Ortalama Sürat (Skaler)", formul: "$v_{\\text{sürat}} = \\frac{\\text{Toplam Alınan Yol}}{\\text{Toplam Zaman}}$\nYön önemsenmez; yörüngenin toplam uzunluğu kullanılır." },
    { id: "tf27", ders: "TYT FİZİK", konu: "Hareket ve Kuvvet", baslik: "Ortalama Hız (Vektörel)", formul: "$\\vec{v}_{\\text{hız}} = \\frac{\\Delta \\vec{x}}{\\Delta t}$\n$\\Delta \\vec{x}$: ilk ve son konum arasındaki en kısa mesafe (yer değiştirme)." },
    { id: "tf28", ders: "TYT FİZİK", konu: "Hareket ve Kuvvet", baslik: "İvme (Birim Zamandaki Hız Değişimi)", formul: "$\\vec{a} = \\frac{\\Delta \\vec{v}}{\\Delta t} = \\frac{\\vec{v}_{\\text{son}} - \\vec{v}_{\\text{ilk}}}{t}$" },
    { id: "tf29", ders: "TYT FİZİK", konu: "Hareket ve Kuvvet", baslik: "Newton’un 2. Hareket Yasası", formul: "$F_{\\text{net}} = m \\cdot a$\nNet kuvvet ile ivme her zaman aynı yönlüdür." },
    { id: "tf30", ders: "TYT FİZİK", konu: "Hareket ve Kuvvet", baslik: "Sürtünme Kuvveti", formul: "$f_s = k \\cdot N$\n$k$: sürtünme katsayısı, $N$: dik tepki kuvveti.\nYatay düzlemde ek düşey kuvvet yoksa $N = m \\cdot g$ alınır." },
    { id: "tf31", ders: "TYT FİZİK", konu: "İş, Güç ve Enerji", baslik: "Fiziksel (Mekanik) İş", formul: "$W = F \\cdot \\Delta x$\nKuvvet hareket doğrultusuna dikse iş yapılmaz ($W = 0$)." },
    { id: "tf32", ders: "TYT FİZİK", konu: "İş, Güç ve Enerji", baslik: "Güç", formul: "$P = \\frac{W}{t} = \\frac{\\Delta E}{t}$\nBirimi Watt'tır." },
    { id: "tf33", ders: "TYT FİZİK", konu: "İş, Güç ve Enerji", baslik: "Öteleme Kinetik Enerjisi", formul: "$E_k = \\frac{1}{2} m \\cdot v^2$" },
    { id: "tf34", ders: "TYT FİZİK", konu: "İş, Güç ve Enerji", baslik: "Yer Çekimi Potansiyel Enerjisi", formul: "$E_p = m \\cdot g \\cdot h$\n$h$: seçilen referans noktasına göre yükseklik." },
    { id: "tf35", ders: "TYT FİZİK", konu: "İş, Güç ve Enerji", baslik: "Yay Kuvveti (Hooke) ve Esneklik Potansiyel Enerjisi", formul: "$F_{\\text{yay}} = k \\cdot x$\n$E_{\\text{yay}} = \\frac{1}{2} k \\cdot x^2$\n$k$: yay sabiti, $x$: sıkışma veya uzama miktarı." },
    { id: "tf36", ders: "TYT FİZİK", konu: "İş, Güç ve Enerji", baslik: "Mekanik Enerji ve Verim", formul: "$E_{\\text{mekanik}} = E_k + E_p$\n$\\text{Verim} = \\frac{\\text{Alınan Enerji (Yapılan İş)}}{\\text{Verilen (Harcanan) Enerji}}$\nSürtünmeli ortamlarda ısıya dönüşen enerji: $W_{\\text{ısı}} = f_s \\cdot \\Delta x$" },
    { id: "tf37", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Elektriksel Yük Miktarı", formul: "$q = n \\cdot e$\n$e = 1{,}6 \\cdot 10^{-19} \\ \\text{C}$" },
    { id: "tf38", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Coulomb Kuvveti", formul: "$F = k \\frac{q_1 \\cdot q_2}{d^2}$\nİki yük birbirine daima eşit büyüklükte ve zıt yönde kuvvet uygular." },
    { id: "tf39", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Elektrik Akım Şiddeti", formul: "$I = \\frac{q}{t}$" },
    { id: "tf40", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "İletken Telin Direnci", formul: "$R = \\rho \\frac{L}{A}$\n$\\rho$: özdirenç, $L$: uzunluk, $A$: kesit alanı." },
    { id: "tf41", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Ohm Yasası", formul: "$V = I \\cdot R$" },
    { id: "tf42", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Seri Bağlı Dirençlerde Eşdeğer Direnç", formul: "$R_{\\text{eş}} = R_1 + R_2 + \\dots$\nSeri kolda tüm dirençlerden aynı akım geçer." },
    { id: "tf43", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Paralel Bağlı Dirençlerde Eşdeğer Direnç", formul: "$\\frac{1}{R_{\\text{eş}}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots$\nParalel kollarda gerilimler eşittir.\nİki direnç için: $R_{\\text{eş}} = \\frac{R_1 \\cdot R_2}{R_1 + R_2}$" },
    { id: "tf44", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Üreteçlerin Bağlanması (İç Dirençsiz)", formul: "Seri düz: $V_{\\text{toplam}} = V_1 + V_2$\nSeri ters: $V_{\\text{toplam}} = \\vert{}V_1 - V_2\\vert{}$\nÖzdeş paralel: $V_{\\text{toplam}} = V$\nTükenme süresi: $t \\propto \\frac{1}{I_{\\text{üreteç}}}$" },
    { id: "tf45", ders: "TYT FİZİK", konu: "Elektrik ve Manyetizma", baslik: "Elektriksel Güç ve Harcanan Enerji", formul: "$P = V \\cdot I = I^2 \\cdot R = \\frac{V^2}{R}$\n$E = P \\cdot t = V \\cdot I \\cdot t$\nBir lambanın parlaklığı onun elektriksel gücüne bağlıdır." },
    { id: "tf46", ders: "TYT FİZİK", konu: "Dalgalar", baslik: "Temel Dalga Hızı Denklemi", formul: "$v = \\lambda \\cdot f = \\frac{\\lambda}{T}$\n$T \\cdot f = 1$\nHız yalnızca ortama; frekans ve periyot yalnızca kaynağa bağlıdır.\nDalga boyu hem ortama hem kaynağa bağlıdır." },
    { id: "tf47", ders: "TYT FİZİK", konu: "Dalgalar", baslik: "Yay Dalgalarının İlerleme Hızı", formul: "$v = \\sqrt{\\frac{F}{\\mu}}$\n$\\mu = \\frac{m}{L}$: yayın birim uzunluğunun kütlesi.\nİnce yayda dalga hızlı, kalın yayda yavaş ilerler." },
    { id: "tf48", ders: "TYT FİZİK", konu: "Dalgalar", baslik: "Su Dalgalarında Derinlik İlişkisi", formul: "$h_{\\text{derin}} > h_{\\text{sığ}} \\implies v_{\\text{derin}} > v_{\\text{sığ}}$\n$\\lambda_{\\text{derin}} > \\lambda_{\\text{sığ}}$\nFrekans sabit kalır." },
    { id: "tf49", ders: "TYT FİZİK", konu: "Optik", baslik: "Toplam Işık Akısı", formul: "$\\Phi = 4\\pi \\cdot I$\n$\\Phi$: ışık akısı (Lümen), $I$: ışık şiddeti (Kandela)." },
    { id: "tf50", ders: "TYT FİZİK", konu: "Optik", baslik: "Aydınlanma Şiddeti", formul: "$E = \\frac{\\Phi}{A} = \\frac{I}{d^2}$\nEğik gelirse: $E = \\frac{I}{d^2} \\cos\\alpha$\n$E$: Lüks, $d$: dik uzaklık, $\\alpha$: normalle yapılan açı." },
    { id: "tf51", ders: "TYT FİZİK", konu: "Optik", baslik: "Kesişen Düzlem Aynalarda Görüntü Sayısı", formul: "$n = \\frac{360^\\circ}{\\alpha} - 1$\n$\\alpha$: iki ayna arasındaki açı." },
    { id: "tf52", ders: "TYT FİZİK", konu: "Optik", baslik: "Küresel Aynalarda Odak Uzaklığı", formul: "$f = \\frac{R}{2}$\nYalnızca aynanın eğrilik yarıçapına bağlıdır; ışığın rengine veya ortama bağlı değildir." },
    { id: "tf53", ders: "TYT FİZİK", konu: "Optik", baslik: "Küresel Ayna ve Mercek Denklemi", formul: "$\\frac{1}{f} = \\frac{1}{d_c} + \\frac{1}{d_g}$\n$d_c$: cismin, $d_g$: görüntünün uzaklığı.\nSanal görüntülerde $d_g$ eksi işaretli alınır." },
    { id: "tf54", ders: "TYT FİZİK", konu: "Optik", baslik: "Görüntü Boyu ve Büyütme Oranı", formul: "$\\frac{H_g}{H_c} = \\frac{d_g}{d_c}$" },
    { id: "tf55", ders: "TYT FİZİK", konu: "Optik", baslik: "Merceklerde Yakınsama", formul: "$Y = \\frac{1}{f}$\n$Y$: diyoptri, $f$: mutlaka metre cinsinden yazılır." },
    { id: "tf56", ders: "TYT FİZİK", konu: "Optik", baslik: "Ortamın Kırıcılık İndisi", formul: "$n = \\frac{c}{v}$\nKırıcılık indisi büyüdükçe ışığın ortamdaki hızı azalır." },
    { id: "tf57", ders: "TYT FİZİK", konu: "Optik", baslik: "Snell Kırılma Yasası", formul: "$n_1 \\cdot \\sin\\theta_1 = n_2 \\cdot \\sin\\theta_2$\nAçılar her zaman yüzey normali ile yapılır." },
    { id: "tf58", ders: "TYT FİZİK", konu: "Optik", baslik: "Sınır Açısı", formul: "$n_{\\text{çok}} \\to n_{\\text{az}}$ geçişinde:\n$\\sin\\theta_{\\text{sınır}} = \\frac{n_{\\text{az}}}{n_{\\text{çok}}}$\nKırılma açısının $90^\\circ$ olduğu gelme açısıdır; bundan büyük açılarda tam yansıma olur." },
    { id: "tf59", ders: "TYT FİZİK", konu: "Optik", baslik: "Görünür Derinlik", formul: "$h_{\\text{görünür}} = h_{\\text{gerçek}} \\cdot \\frac{n_{\\text{gözlemci}}}{n_{\\text{cisim}}}$\nHavadan suya bakınca cisimler olduğundan daha yakında görünür." },
    { id: "tk1", ders: "TYT KİMYA", konu: "Atom ve Periyodik Sistem", baslik: "Kütle Numarası (Nükleon Sayısı)", formul: "$A = p + n$\n$A$: kütle numarası, $p$: proton sayısı (atom numarası), $n$: nötron sayısı." },
    { id: "tk2", ders: "TYT KİMYA", konu: "Atom ve Periyodik Sistem", baslik: "İyon Yükü ve Elektron Sayısı İlişkisi", formul: "$\\text{İyon Yükü} = p - e^-$\n$p = e^- + \\text{İyon Yükü}$\nKatyonlarda (+) elektron verilmiştir ($p > e^-$), anyonlarda (−) elektron alınmıştır ($e^- > p$)." },
    { id: "tk3", ders: "TYT KİMYA", konu: "Atom ve Periyodik Sistem", baslik: "Ortalama Atom Kütlesi", formul: "$\\text{Ortalama Atom Kütlesi} = \\frac{(M_1 \\cdot \\%_1) + (M_2 \\cdot \\%_2) + \\dots}{100}$\n$M_1, M_2$: izotop kütle numaraları, $\\%_1, \\%_2$: bulunma yüzdeleri." },
    { id: "tk4", ders: "TYT KİMYA", konu: "Maddenin Hâlleri", baslik: "Celsius - Kelvin Sıcaklık Dönüşümü", formul: "$T(\\text{Kelvin}) = t(^\\circ\\text{C}) + 273$\nMutlak sıcaklık negatif olamaz: $0 \\ \\text{K} = -273^\\circ\\text{C}$" },
    { id: "tk5", ders: "TYT KİMYA", konu: "Maddenin Hâlleri", baslik: "Bağıl Nem Oranı", formul: "$\\text{Bağıl Nem} (\\%) = \\frac{P_{\\text{su buharı}}}{P_{\\text{doygunluk}}} \\cdot 100$\n$P_{\\text{su buharı}}$: havadaki su buharının kısmi basıncı, $P_{\\text{doygunluk}}$: o sıcaklıkta taşınabilecek maksimum basınç." },
    { id: "tk6", ders: "TYT KİMYA", konu: "Kimyanın Temel Kanunları", baslik: "Kütlenin Korunumu Kanunu (Lavoisier)", formul: "$\\sum m_{\\text{girenler}} = \\sum m_{\\text{ürünler}}$\nKapalı veya açık sistem fark etmeksizin toplam kütle korunur.\nArtan madde varsa: $m_{\\text{başlangıç}} = m_{\\text{ürün}} + m_{\\text{artan}}$" },
    { id: "tk7", ders: "TYT KİMYA", konu: "Kimyanın Temel Kanunları", baslik: "Sabit Oranlar Kanunu (Proust)", formul: "$\\frac{m_X}{m_Y} = \\frac{a \\cdot X}{b \\cdot Y}$\n$X_aY_b$ bileşiğinde $a, b$: atom sayıları, $X, Y$: elementlerin atom kütleleri." },
    { id: "tk8", ders: "TYT KİMYA", konu: "Kimyanın Temel Kanunları", baslik: "Bileşikteki Elementin Kütlece Yüzdesi", formul: "$\\% X = \\frac{m_X}{m_{\\text{bileşik}}} \\cdot 100$\n$m_{\\text{bileşik}} = m_X + m_Y$" },
    { id: "tk9", ders: "TYT KİMYA", konu: "Kimyanın Temel Kanunları", baslik: "Katlı Oranlar Kanunu (Dalton)", formul: "$\\text{Katlı Oran} = \\frac{m_{Y,1}}{m_{Y,2}}$ ($m_X$ sabitken)\nYalnızca iki farklı elementten oluşan iki farklı bileşikte aranır.\nBasit formülleri aynı olan bileşikler arasında katlı oran aranmaz." },
    { id: "tk10", ders: "TYT KİMYA", konu: "Mol Kavramı ve Kimyasal Hesaplamalar", baslik: "Tanecik Sayısından Mol Bulma", formul: "$n = \\frac{N}{N_A}$\n$N_A$: Avogadro sayısı ($6{,}02 \\cdot 10^{23}$)" },
    { id: "tk11", ders: "TYT KİMYA", konu: "Mol Kavramı ve Kimyasal Hesaplamalar", baslik: "Kütleden Mol Bulma", formul: "$n = \\frac{m}{M_A}$\n$M_A$: mol kütlesi (g/mol)" },
    { id: "tk12", ders: "TYT KİMYA", konu: "Mol Kavramı ve Kimyasal Hesaplamalar", baslik: "Normal Koşullarda (NK) Gaz Hacmi", formul: "$n = \\frac{V}{22{,}4}$\n$0^\\circ\\text{C}$ ve $1 \\ \\text{atm}$: yalnızca gazlar için $1 \\ \\text{mol} = 22{,}4 \\ \\text{L}$" },
    { id: "tk13", ders: "TYT KİMYA", konu: "Mol Kavramı ve Kimyasal Hesaplamalar", baslik: "Oda Koşullarında (OK) Gaz Hacmi", formul: "$n = \\frac{V}{24{,}5}$\n$25^\\circ\\text{C}$ ve $1 \\ \\text{atm}$: yalnızca gazlar için $1 \\ \\text{mol} = 24{,}5 \\ \\text{L}$" },
    { id: "tk14", ders: "TYT KİMYA", konu: "Mol Kavramı ve Kimyasal Hesaplamalar", baslik: "AKB - Gram Dönüşümü", formul: "$1 \\ \\text{akb} = \\frac{1}{N_A} \\ \\text{gram}$\n$1 \\ \\text{tane tanecik} = M_A \\ \\text{akb} = \\frac{M_A}{N_A} \\ \\text{gram}$\n$1 \\ \\text{mol}$ tanecik $M_A$ gramdır." },
    { id: "tk15", ders: "TYT KİMYA", konu: "Mol Kavramı ve Kimyasal Hesaplamalar", baslik: "Tepkime Verim Yüzdesi", formul: "$\\% \\ \\text{Verim} = \\frac{\\text{Gerçek (Deneysel) Verim}}{\\text{Teorik (Kuramsal) Verim}} \\cdot 100$\nTeorik verim, sınırlayıcı (biten) bileşene göre hesaplanan maksimum üründür." },
    { id: "tk16", ders: "TYT KİMYA", konu: "Mol Kavramı ve Kimyasal Hesaplamalar", baslik: "Saflık Yüzdesi", formul: "$\\% \\ \\text{Saflık} = \\frac{m_{\\text{saf madde}}}{m_{\\text{karışım (toplam)}}} \\cdot 100$\nTepkimeye yalnızca saf madde girer; safsızlıklar tepkime vermez." },
    { id: "tk17", ders: "TYT KİMYA", konu: "Karışımlar (Derişim Birimleri)", baslik: "Kütlece Yüzde Derişim", formul: "$\\% C = \\frac{m_{\\text{çözünen}}}{m_{\\text{çözelti}}} \\cdot 100$\n$m_{\\text{çözelti}} = m_{\\text{çözünen}} + m_{\\text{çözücü}}$" },
    { id: "tk18", ders: "TYT KİMYA", konu: "Karışımlar (Derişim Birimleri)", baslik: "Çözeltilerin Karıştırılması ve Seyreltilmesi", formul: "$m_1 \\cdot \\%_1 + m_2 \\cdot \\%_2 + \\dots = m_{\\text{son}} \\cdot \\%_{\\text{son}}$\nSaf su eklenirse veya su buharlaştırılırsa suyun yüzdesi %0 alınır.\nSaf çözünen (tuz, şeker) eklenirse yüzdesi %100 alınır." },
    { id: "tk19", ders: "TYT KİMYA", konu: "Karışımlar (Derişim Birimleri)", baslik: "Hacimce Yüzde Derişim", formul: "$\\% V = \\frac{V_{\\text{çözünen}}}{V_{\\text{çözelti}}} \\cdot 100$\nGenellikle sıvı-sıvı çözeltilerde (alkol-su) kullanılır.\nAksi belirtilmedikçe $V_{\\text{çözelti}} = V_{\\text{çözünen}} + V_{\\text{çözücü}}$ kabul edilir." },
    { id: "tk20", ders: "TYT KİMYA", konu: "Karışımlar (Derişim Birimleri)", baslik: "ppm (Milyonda Bir Kısım)", formul: "$\\text{ppm} = \\frac{m_{\\text{çözünen (mg)}}}{m_{\\text{çözelti (kg)}}}$\n$\\text{ppm} = \\frac{m_{\\text{çözünen (g)}}}{m_{\\text{çözelti (g)}}} \\cdot 10^6$\nÇok seyreltik çözeltilerde kullanılır." },
    { id: "tk21", ders: "TYT KİMYA", konu: "Asitler, Bazlar ve Tuzlar", baslik: "Tam Nötralleşme Şartı", formul: "$n_{H^+} = n_{OH^-}$\n$n_{H^+} = n_{\\text{asit}} \\cdot z_{\\text{asit}}$\n$n_{OH^-} = n_{\\text{baz}} \\cdot z_{\\text{baz}}$\nz: tesir değerliği (asidin verdiği H⁺ ya da bazın verdiği OH⁻ sayısı)." },
    { id: "tk22", ders: "TYT KİMYA", konu: "Asitler, Bazlar ve Tuzlar", baslik: "pH Ölçeği (25°C)", formul: "$\\text{pH} < 7$: Asidik\n$\\text{pH} = 7$: Nötr\n$\\text{pH} > 7$: Bazik\npH küçüldükçe asitlik, büyüdükçe bazlık artar." },
    { id: "mt66", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Kök İşaretleri", formul: "$ax^2 + bx + c = 0$ için:\nZıt işaretli kökler ($x_1 < 0 < x_2$): $\\frac{c}{a} < 0$\nİki pozitif kök: $\\Delta \\ge 0, \\quad \\frac{c}{a} > 0, \\quad -\\frac{b}{a} > 0$\nİki negatif kök: $\\Delta \\ge 0, \\quad \\frac{c}{a} > 0, \\quad -\\frac{b}{a} < 0$" },
    { id: "mt67", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Kök Özdeşlikleri", formul: "$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$\n$\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1 \\cdot x_2}$\n$x_1^3 + x_2^3 = (x_1 + x_2)^3 - 3x_1x_2(x_1 + x_2)$\n$(x_1 - x_2)^2 = (x_1 + x_2)^2 - 4x_1x_2$" },
    { id: "mt68", ders: "AYT MATEMATİK", konu: "İkinci Dereceden Denklemler ve Karmaşık Sayılar", baslik: "Karmaşık Sayı Pratikleri", formul: "$(1 + i)^2 = 2i$\n$(1 - i)^2 = -2i$" },
    { id: "mt69", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Trigonometrik İfade Değer Aralığı", formul: "$f(x) = a\\sin x + b\\cos x$ için:\n$-\\sqrt{a^2 + b^2} \\le f(x) \\le \\sqrt{a^2 + b^2}$" },
    { id: "mt70", ders: "AYT MATEMATİK", konu: "Trigonometri", baslik: "Yarım Açı Kare Özdeşlikleri", formul: "$1 + \\cos(2x) = 2\\cos^2 x$\n$1 - \\cos(2x) = 2\\sin^2 x$\n$\\cos^2 x = \\frac{1 + \\cos(2x)}{2}, \\quad \\sin^2 x = \\frac{1 - \\cos(2x)}{2}$" },
    { id: "mt71", ders: "AYT MATEMATİK", konu: "Parabol (İkinci Dereceden Fonksiyonlar)", baslik: "İntegralsiz Alan Kısayolları (Parabol)", formul: "Tepe noktası dikdörtgeni: Parabol eğrisi dikdörtgenin alanını S (iç) ve 2S (dış) olarak böler.\nKesişim kökleri $x_1, x_2$ olan parabol-doğru (veya iki parabol) arası alan:\n$\\text{Alan} = \\frac{\\vert{}a_{\\text{fark}}\\vert{}}{6} \\cdot (x_2 - x_1)^3$" },
    { id: "tm1", ders: "TYT MATEMATİK", konu: "Temel Kavramlar ve Ardışık Sayılar", baslik: "Terim Sayısı", formul: "$\\text{Terim Sayısı} = \\frac{\\text{Son Terim} - \\text{İlk Terim}}{\\text{Artış Miktarı}} + 1$\nDüzenli artan veya azalan sayı dizisindeki toplam terim adedini verir." },
    { id: "tm2", ders: "TYT MATEMATİK", konu: "Temel Kavramlar ve Ardışık Sayılar", baslik: "Ardışık Terimler Toplamı", formul: "$\\text{Toplam} = \\left(\\frac{\\text{Son Terim} + \\text{İlk Terim}}{2}\\right) \\cdot \\text{Terim Sayısı}$\nİlk ve son terimin ortalaması terim sayısıyla çarpılır." },
    { id: "tm3", ders: "TYT MATEMATİK", konu: "Temel Kavramlar ve Ardışık Sayılar", baslik: "Gauss Toplam Formülleri", formul: "Doğal sayılar: $1 + 2 + 3 + \\dots + n = \\frac{n(n + 1)}{2}$\nÇift sayılar: $2 + 4 + 6 + \\dots + 2n = n(n + 1)$\nTek sayılar: $1 + 3 + 5 + \\dots + (2n - 1) = n^2$" },
    { id: "tm4", ders: "TYT MATEMATİK", konu: "Temel Kavramlar ve Ardışık Sayılar", baslik: "Ardışık Küpler Toplamı", formul: "$1^3 + 2^3 + 3^3 + \\dots + n^3 = \\left[\\frac{n(n + 1)}{2}\\right]^2$" },
    { id: "tm5", ders: "TYT MATEMATİK", konu: "Temel Kavramlar ve Ardışık Sayılar", baslik: "Genel n. Kuvvet Farkı ve Toplamı", formul: "$a^n - b^n = (a - b) \\cdot K$\n$K = a^{n-1} + a^{n-2}b + \\dots + ab^{n-2} + b^{n-1}$\n$n$ tek ise: $a^n + b^n = (a + b) \\cdot L$\n$L = a^{n-1} - a^{n-2}b + \\dots - ab^{n-2} + b^{n-1}$" },
    { id: "tm6", ders: "TYT MATEMATİK", konu: "Sayı Basamakları ve Bölme - Bölünebilme", baslik: "Basamak Çözümleme", formul: "$(abc)_{10} = 100a + 10b + c$\n$a$: yüzler, $b$: onlar, $c$: birler basamağı ($a \\neq 0$)." },
    { id: "tm7", ders: "TYT MATEMATİK", konu: "Sayı Basamakları ve Bölme - Bölünebilme", baslik: "Bölme Özdeşliği", formul: "$A = B \\cdot C + K$ ve $0 \\le K < B$\n$A$: bölünen, $B$: bölen, $C$: bölüm, $K$: kalan.\nKalan bölenden küçük olmalıdır; $K < C$ ise $B$ ile $C$ yer değiştirebilir." },
    { id: "tm8", ders: "TYT MATEMATİK", konu: "Sayı Basamakları ve Bölme - Bölünebilme", baslik: "Kritik Bölünebilme Kuralları", formul: "3 ve 9 ile: Rakamları toplamı 3'ün (veya 9'un) katı olmalıdır.\n4 ve 8 ile: Son iki basamak 4'ün, son üç basamak 8'in katı olmalıdır.\n11 ile: Birler basamağından sola doğru +, -, +, - işaretleri yazılır; toplam 11\\'in katı ($0, \\pm 11, \\dots$) olmalıdır.\nAralarında asal çarpanlara bölünebilme: Aralarında asal iki sayıya ayrı ayrı bölünen sayı, çarpımlarına da bölünür (6 için 2 ve 3; 12 için 3 ve 4; 36 için 4 ve 9)." },
    { id: "tm9", ders: "TYT MATEMATİK", konu: "Asal Çarpanlar, EBOB ve EKOK", baslik: "Pozitif Tam Bölen Sayısı (PBS)", formul: "$A = a^x \\cdot b^y \\cdot c^z$ ($a, b, c$ farklı asal) ise:\n$\\text{PBS} = (x + 1)(y + 1)(z + 1)$\nTam bölen sayısı $= 2 \\cdot \\text{PBS}$" },
    { id: "tm10", ders: "TYT MATEMATİK", konu: "Asal Çarpanlar, EBOB ve EKOK", baslik: "EBOB - EKOK Temel Çarpım Özelliği", formul: "$\\text{EBOB}(a, b) \\cdot \\text{EKOK}(a, b) = a \\cdot b$\nYalnızca iki sayı için geçerlidir." },
    { id: "tm11", ders: "TYT MATEMATİK", konu: "Asal Çarpanlar, EBOB ve EKOK", baslik: "Aralarında Asal İki Sayı İçin EBOB ve EKOK", formul: "$\\text{EBOB}(a, b) = 1$\n$\\text{EKOK}(a, b) = a \\cdot b$" },
    { id: "tm12", ders: "TYT MATEMATİK", konu: "Rasyonel Sayılar ve Basit Eşitsizlikler", baslik: "Devirli Ondalık Sayıyı Kesre Çevirme", formul: "$\\text{Kesir} = \\frac{\\text{Sayının Tamamı} - \\text{Devretmeyen Kısım}}{\\text{Devreden Kadar 9, Devretmeyen Kadar 0}}$\nPayda virgül yokmuş gibi işlem yapılır; payda yalnızca virgülden sonraki basamaklara göre oluşturulur." },
    { id: "tm13", ders: "TYT MATEMATİK", konu: "Rasyonel Sayılar ve Basit Eşitsizlikler", baslik: "Eşitsizliklerde Kare Alma Kuralı", formul: "$a < x < b$ için:\n$a$ ve $b$ aynı işaretliyse sınırların kareleri alınır (negatiflerde yön değişir).\n$a$ negatif, $b$ pozitifse: $0 \\le x^2 < \\max(a^2, b^2)$" },
    { id: "tm14", ders: "TYT MATEMATİK", konu: "Mutlak Değer", baslik: "Mutlak Değer Tanımı", formul: "$\\vert{}x\\vert{} = \\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}$\nSonuç asla negatif olamaz: $\\vert{}x\\vert{} \\ge 0$" },
    { id: "tm15", ders: "TYT MATEMATİK", konu: "Mutlak Değer", baslik: "Mutlak Değer Eşitsizlik Açılımları", formul: "$a > 0$ için:\n$\\vert{}x\\vert{} < a \\iff -a < x < a$\n$\\vert{}x\\vert{} > a \\iff x > a \\ \\text{veya} \\ x < -a$" },
    { id: "tm16", ders: "TYT MATEMATİK", konu: "Mutlak Değer", baslik: "Üçgen Eşitsizliği", formul: "$\\vert{}x + y\\vert{} \\le \\vert{}x\\vert{} + \\vert{}y\\vert{}$\nAynı işaretliyse (veya biri sıfırsa) eşitlik, zıt işaretliyse küçüktür durumu sağlanır." },
    { id: "tm17", ders: "TYT MATEMATİK", konu: "Üslü ve Köklü Sayılar", baslik: "Temel Üslü Sayı Kuralları", formul: "$x^a \\cdot x^b = x^{a+b}, \\quad \\frac{x^a}{x^b} = x^{a-b}$\n$(x^a)^b = x^{a \\cdot b}, \\quad x^{-n} = \\frac{1}{x^n}$" },
    { id: "tm18", ders: "TYT MATEMATİK", konu: "Üslü ve Köklü Sayılar", baslik: "Köklü Sayıyı Üslü İfadeye Çevirme", formul: "$\\sqrt[n]{x^m} = x^{\\frac{m}{n}}$\nKök derecesi $n$ çift ise $\\sqrt[n]{x^n} = \\vert{}x\\vert{}$, tek ise $\\sqrt[n]{x^n} = x$" },
    { id: "tm19", ders: "TYT MATEMATİK", konu: "Üslü ve Köklü Sayılar", baslik: "Paydayı Rasyonel Yapma (İki Kare Farkı Eşleniği)", formul: "$(\\sqrt{a} - \\sqrt{b})(\\sqrt{a} + \\sqrt{b}) = a - b$\nKesir paydanın eşleniği ile genişletilir." },
    { id: "tm20", ders: "TYT MATEMATİK", konu: "Üslü ve Köklü Sayılar", baslik: "Özel İç İçe Kök Kuralı", formul: "$x > y$ için: $\\sqrt{(x + y) \\pm 2\\sqrt{x \\cdot y}} = \\sqrt{x} \\pm \\sqrt{y}$\nİçteki kökün önünde 2 katsayısı olmalı; toplamı $x + y$, çarpımı $x \\cdot y$ olan iki sayı bulunur." },
    { id: "tm21", ders: "TYT MATEMATİK", konu: "Oran - Orantı ve Ortalamalar", baslik: "Orantı Sabiti (k) Özelliği", formul: "$\\frac{a}{b} = \\frac{c}{d} = k \\implies \\frac{m \\cdot a + n \\cdot c}{m \\cdot b + n \\cdot d} = k$" },
    { id: "tm22", ders: "TYT MATEMATİK", konu: "Oran - Orantı ve Ortalamalar", baslik: "Doğru ve Ters Orantı Denklemleri", formul: "Doğru orantı (bölüm sabit): $\\frac{x}{y} = k$\nTers orantı (çarpım sabit): $x \\cdot y = k$" },
    { id: "tm23", ders: "TYT MATEMATİK", konu: "Oran - Orantı ve Ortalamalar", baslik: "Bileşik Orantı", formul: "$\\frac{\\text{1. Yapılan İş}}{\\text{2. Yapılan İş}} = \\frac{\\text{1. İşe ait diğer verilerin çarpımı}}{\\text{2. İşe ait diğer verilerin çarpımı}}$" },
    { id: "tm24", ders: "TYT MATEMATİK", konu: "Oran - Orantı ve Ortalamalar", baslik: "Aritmetik ve Geometrik Ortalama", formul: "$\\text{AO} = \\frac{x_1 + x_2 + \\dots + x_n}{n}$\n$\\text{GO} = \\sqrt[n]{x_1 \\cdot x_2 \\cdot \\dots \\cdot x_n}$\nPozitif reel sayılarda daima $\\text{AO} \\ge \\text{GO}$" },
    { id: "tm25", ders: "TYT MATEMATİK", konu: "Oran - Orantı ve Ortalamalar", baslik: "Harmonik Ortalama", formul: "$\\text{HO} = \\frac{n}{\\frac{1}{x_1} + \\frac{1}{x_2} + \\dots + \\frac{1}{x_n}}$\nİki sayı için: $\\text{HO} = \\frac{2ab}{a + b}$" },
    { id: "tm26", ders: "TYT MATEMATİK", konu: "Oran - Orantı ve Ortalamalar", baslik: "Ortalamalar İlişkisi", formul: "$\\text{AO} \\ge \\text{GO} \\ge \\text{HO}$\nİki sayı için: $\\text{GO}^2 = \\text{AO} \\cdot \\text{HO}$" },
    { id: "tm27", ders: "TYT MATEMATİK", konu: "Kümeler ve Mantık", baslik: "Alt Küme Sayısı", formul: "$s(A) = n$ için:\nTüm alt kümeler: $2^n$\nÖz alt kümeler: $2^n - 1$" },
    { id: "tm28", ders: "TYT MATEMATİK", konu: "Kümeler ve Mantık", baslik: "Birleşim Kümesinin Eleman Sayısı", formul: "İki küme: $s(A \\cup B) = s(A) + s(B) - s(A \\cap B)$\nÜç küme: $s(A \\cup B \\cup C) = s(A) + s(B) + s(C)$\n$- s(A \\cap B) - s(A \\cap C) - s(B \\cap C) + s(A \\cap B \\cap C)$" },
    { id: "tm29", ders: "TYT MATEMATİK", konu: "Kümeler ve Mantık", baslik: "De Morgan Kuralları", formul: "Kümelerde: $(A \\cup B)^\\prime = A^\\prime \\cap B^\\prime$\n$(A \\cap B)^\\prime = A^\\prime \\cup B^\\prime$\nMantıkta: $(p \\lor q)^\\prime \\equiv p^\\prime \\land q^\\prime$\n$(p \\land q)^\\prime \\equiv p^\\prime \\lor q^\\prime$" },
    { id: "tm30", ders: "TYT MATEMATİK", konu: "Kümeler ve Mantık", baslik: "Koşullu Önerme (İse Bağlacı) Dönüşümleri", formul: "$p \\Rightarrow q \\equiv p^\\prime \\lor q$\nKarşıt tersi: $p \\Rightarrow q \\equiv q^\\prime \\Rightarrow p^\\prime$" },
    { id: "tm31", ders: "TYT MATEMATİK", konu: "Problemler", baslik: "Yaş Problemleri (Yaş Farkı Sabitliği)", formul: "$\\text{Yaş Farkı} = y_1 - y_2 = \\text{sabit}$\n$n$ kişinin yaşları toplamı $t$ yıl sonra $n \\cdot t$ kadar artar." },
    { id: "tm32", ders: "TYT MATEMATİK", konu: "Problemler", baslik: "Yüzde ve Kâr - Zarar Problemleri", formul: "Kârlı satış: $\\text{Satış} = \\text{Maliyet} \\cdot \\left(1 + \\frac{\\% \\text{Kâr}}{100}\\right)$\nZararlı/indirimli satış: $\\text{Satış} = \\text{Maliyet} \\cdot \\left(1 - \\frac{\\% \\text{Zarar}}{100}\\right)$\nArdışık yüzde: $x \\cdot \\frac{a}{100} \\cdot \\frac{b}{100}$\nİşlem kolaylığı için başlangıç değerini 100 veya 100x seçmek pratiktir." },
    { id: "tm33", ders: "TYT MATEMATİK", konu: "Problemler", baslik: "Basit Faiz Formülü", formul: "Yıllık: $F = \\frac{A \\cdot n \\cdot t}{100}$\nAylık: $F = \\frac{A \\cdot n \\cdot t}{1200}$\nGünlük: $F = \\frac{A \\cdot n \\cdot t}{36000}$\n$F$: faiz getirisi, $A$: anapara, $n$: faiz yüzdesi, $t$: süre." },
    { id: "tm34", ders: "TYT MATEMATİK", konu: "Problemler", baslik: "Karışım Problemleri", formul: "$m_1 \\cdot \\%_1 + m_2 \\cdot \\%_2 + \\dots = m_{\\text{son}} \\cdot \\%_{\\text{son}}$\nSaf su eklenirse veya su buharlaştırılırsa suyun yüzdesi %0, saf çözünen eklenirse %100 alınır." },
    { id: "tm35", ders: "TYT MATEMATİK", konu: "Problemler", baslik: "Hareket (Hız) Problemleri", formul: "Yol: $x = v \\cdot t$\nZıt yönlü karşılaşma: $t_{\\text{karşılaşma}} = \\frac{x}{v_1 + v_2}$\nAynı yönlü yetişme ($v_1 > v_2$): $t_{\\text{yetişme}} = \\frac{x}{v_1 - v_2}$\nOrtalama hız: $v_{\\text{ort}} = \\frac{\\text{Toplam Yol}}{\\text{Toplam Zaman}}$\nGidiş-dönüş eşit mesafe: $v_{\\text{ort}} = \\frac{2 \\cdot v_1 \\cdot v_2}{v_1 + v_2}$\nAkıntı yönünde: $v_{\\text{tekne}} + v_{\\text{akıntı}}$\nAkıntıya karşı: $v_{\\text{tekne}} - v_{\\text{akıntı}}$\nTren-tünel: $x_{\\text{tren}} + x_{\\text{tünel}} = v_{\\text{tren}} \\cdot t$" },
    { id: "tm36", ders: "TYT MATEMATİK", konu: "Problemler", baslik: "İşçi ve Havuz Problemleri", formul: "$\\frac{1}{t_1} + \\frac{1}{t_2} = \\frac{1}{t_{\\text{birlikte}}}$\nİşin yalnızca a/b kadarı yapılıyorsa sağ taraf a/b alınır.\nHavuzu boşaltan musluğun kesri eksi (-) yazılır." },
    { id: "tm37", ders: "TYT MATEMATİK", konu: "Veri ve İstatistik", baslik: "Aritmetik Ortalama", formul: "$\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n}$\nHer terime k eklenirse veya çıkarılırsa ortalama da k kadar artar veya azalır." },
    { id: "tm38", ders: "TYT MATEMATİK", konu: "Veri ve İstatistik", baslik: "Ortanca (Medyan)", formul: "Küçükten büyüğe sıralanmış verinin tam ortasındaki değerdir.\n$n$ tek ise $\\frac{n+1}{2}$. terim, çift ise ortadaki iki terimin ortalaması." },
    { id: "tm39", ders: "TYT MATEMATİK", konu: "Veri ve İstatistik", baslik: "Tepe Değer (Mod)", formul: "Veri grubunda en sık tekrar eden değerdir.\nTüm veriler eşit sayıda tekrar ediyorsa mod yoktur; birden fazla değer en çok tekrar ediyorsa çok modludur." },
    { id: "tm40", ders: "TYT MATEMATİK", konu: "Veri ve İstatistik", baslik: "Açıklık (Ranj)", formul: "$\\text{Açıklık} = \\text{En Büyük Veri} - \\text{En Küçük Veri}$" },
    { id: "tm41", ders: "TYT MATEMATİK", konu: "Veri ve İstatistik", baslik: "Standart Sapma", formul: "$s = \\sqrt{\\frac{(x_1 - \\bar{x})^2 + (x_2 - \\bar{x})^2 + \\dots + (x_n - \\bar{x})^2}{n - 1}}$\nKüçükse veriler birbirine yakın (homojen), büyükse dağınıktır (heterojen)." },
    { id: "tm42", ders: "TYT MATEMATİK", konu: "Sayma ve Olasılık (TYT Temelleri)", baslik: "Toplama ve Çarpma Yoluyla Sayma", formul: "\"veya\" durumu: $m + n$ farklı seçim\n\"ve\" durumu: $m \\cdot n$ farklı seçim" },
    { id: "tm43", ders: "TYT MATEMATİK", konu: "Sayma ve Olasılık (TYT Temelleri)", baslik: "Faktöriyel", formul: "$n! = n \\cdot (n - 1) \\cdot (n - 2) \\dots 2 \\cdot 1$\n$0! = 1$ ve $1! = 1$\n$n! = n \\cdot (n - 1)!$" },
    { id: "tm44", ders: "TYT MATEMATİK", konu: "Sayma ve Olasılık (TYT Temelleri)", baslik: "Permütasyon (Sıralama)", formul: "$P(n, r) = \\frac{n!}{(n - r)!}$\nSıranın önemli olduğu sorularda kullanılır." },
    { id: "tm45", ders: "TYT MATEMATİK", konu: "Sayma ve Olasılık (TYT Temelleri)", baslik: "Kombinasyon (Seçme)", formul: "$C(n, r) = \\binom{n}{r} = \\frac{n!}{(n - r)! \\cdot r!}$\nSıra gözetmeksizin seçme sayısıdır." },
    { id: "tm46", ders: "TYT MATEMATİK", konu: "Sayma ve Olasılık (TYT Temelleri)", baslik: "Basit Olayların Olasılığı", formul: "$P(A) = \\frac{s(A)}{s(E)}$ ve $0 \\le P(A) \\le 1$\n$P(A) + P(A^\\prime) = 1$" },
    { id: "tm47", ders: "TYT MATEMATİK", konu: "Sayma ve Olasılık (TYT Temelleri)", baslik: "Fonksiyon Sayıları", formul: "$s(A) = m, \\ s(B) = n$ için:\nTüm fonksiyonlar: $n^m$\nBirebir fonksiyonlar ($n \\ge m$): $P(n, m) = \\frac{n!}{(n - m)!}$\nSabit fonksiyonlar: $n$" },
    { id: "tm48", ders: "TYT MATEMATİK", konu: "Sayma ve Olasılık (TYT Temelleri)", baslik: "Geometrik Kombinasyon", formul: "Doğru sayısı: $\\binom{n}{2}$\nÜçgen sayısı: $\\binom{n}{3}$\nParalelkenar sayısı: $\\binom{n}{2} \\cdot \\binom{m}{2}$" },
    { id: "gm1", ders: "TYT GEOMETRİ", konu: "Doğruda ve Üçgende Açılar", baslik: "Temel Üçgen Açı Kuralları", formul: "İç açılar toplamı: $180^\\circ$\nDış açılar toplamı: $360^\\circ$\nİki iç açının toplamı, kendilerine komşu olmayan bir dış açıya eşittir." },
    { id: "gm2", ders: "TYT GEOMETRİ", konu: "Doğruda ve Üçgende Açılar", baslik: "Bumerang (Şalvar) Kuralı", formul: "$x = a + b + c$\nİçbükey dörtgende içteki üç açının toplamı dışbükey açıya eşittir.", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"9 -12 202 158\" width=\"202\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"110.0,15.0 30.0,125.0 190.0,125.0 110.0,85.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><text x=\"110.0\" y=\"8.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"20.2\" y=\"133.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"199.8\" y=\"133.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"110.0\" y=\"100.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><path d=\"M100.6,27.9 A16,16 0 0 0 110.0,31.0\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"102.3\" y=\"42.8\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><path d=\"M40.6,110.4 A18,18 0 0 1 48.0,125.0\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"54.1\" y=\"116.7\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><path d=\"M172.0,125.0 A18,18 0 0 1 173.9,117.0\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"163.7\" y=\"122.8\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><path d=\"M110.0,71.0 A14,14 0 0 1 122.5,91.3\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"129.6\" y=\"76.9\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">x</text></svg>"] },
    { id: "gm3", ders: "TYT GEOMETRİ", konu: "Doğruda ve Üçgende Açılar", baslik: "İki İç Açıortay Arasındaki Açı", formul: "$\\alpha = 90^\\circ + \\frac{m(\\hat{A})}{2}$\n$\\hat{A}$: tepe açısı", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"12 -12 196 162\" width=\"196\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"110.0,15.0 30.0,125.0 190.0,125.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"30.0\" y1=\"125.0\" x2=\"110.0\" y2=\"84.3\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><line x1=\"190.0\" y1=\"125.0\" x2=\"110.0\" y2=\"84.3\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><path d=\"M95.7,91.5 A16,16 0 0 0 124.3,91.5\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"110.0\" y=\"113.3\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text><path d=\"M100.6,27.9 A16,16 0 0 0 119.4,27.9\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"110.0\" y=\"44.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">A</text><text x=\"110.0\" y=\"8.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"23.5\" y=\"137.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"196.5\" y=\"137.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"110.0\" y=\"78.3\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">I</text></svg>"] },
    { id: "gm4", ders: "TYT GEOMETRİ", konu: "Doğruda ve Üçgende Açılar", baslik: "İki Dış Açıortay Arasındaki Açı", formul: "$\\alpha = 90^\\circ - \\frac{m(\\hat{A})}{2}$\n$\\hat{A}$: tepe açısı", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"50 -19 119 184\" width=\"119\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"110.0,8.0 75.0,85.0 145.0,85.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"75.0\" y1=\"85.0\" x2=\"58.4\" y2=\"121.4\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"145.0\" y1=\"85.0\" x2=\"161.6\" y2=\"121.4\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"75.0\" y1=\"85.0\" x2=\"110.0\" y2=\"139.4\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><line x1=\"145.0\" y1=\"85.0\" x2=\"110.0\" y2=\"139.4\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><path d=\"M100.3,124.2 A18,18 0 0 1 119.7,124.2\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"110.0\" y=\"116.4\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text><path d=\"M104.2,20.7 A14,14 0 0 0 115.8,20.7\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"110.0\" y=\"35.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">A</text><text x=\"110.0\" y=\"1.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"63.0\" y=\"80.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"157.0\" y=\"80.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"110.0\" y=\"153.4\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text></svg>"] },
    { id: "gm5", ders: "TYT GEOMETRİ", konu: "Doğruda ve Üçgende Açılar", baslik: "Bir İç ve Bir Dış Açıortay Arasındaki Açı", formul: "$\\alpha = \\frac{m(\\hat{A})}{2}$\n$\\hat{A}$: tepe açısı", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"18 -27 252 189\" width=\"252\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"95.0,15.0 35.0,125.0 195.0,125.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"195.0\" y1=\"125.0\" x2=\"221.9\" y2=\"154.6\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"35.0\" y1=\"125.0\" x2=\"252.0\" y2=\"-3.8\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><line x1=\"195.0\" y1=\"125.0\" x2=\"252.0\" y2=\"-3.8\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><path d=\"M236.5,5.4 A18,18 0 0 0 244.7,12.7\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"234.1\" y=\"20.4\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text><path d=\"M88.3,27.3 A14,14 0 0 0 104.4,25.4\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"97.7\" y=\"41.8\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">A</text><text x=\"93.0\" y=\"8.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"29.7\" y=\"138.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"186.0\" y=\"141.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"259.3\" y=\"-6.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">E</text></svg>"] },
    { id: "gm6", ders: "TYT GEOMETRİ", konu: "Dik Üçgen ve Özel Üçgenler", baslik: "Pisagor Teoremi", formul: "$a^2 + b^2 = c^2$\n$a, b$: dik kenarlar, $c$: hipotenüs", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"3 8 190 130\" width=\"190\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"170.0,110.0 30.0,35.0 30.0,110.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><polyline points=\"39.0,110.0 39.0,101.0 30.0,101.0\" fill=\"none\" stroke-width=\"1.2\"/><text x=\"181.0\" y=\"114.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"30.0\" y=\"28.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"20.0\" y=\"114.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"100.0\" y=\"126.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><text x=\"14.0\" y=\"75.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"108.0\" y=\"62.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text></svg>"] },
    { id: "gm7", ders: "TYT GEOMETRİ", konu: "Dik Üçgen ve Özel Üçgenler", baslik: "Öklid Bağıntıları", formul: "Dikten dik inince: $h$ yükseklik, $p, k$ hipotenüs parçaları, $c = p + k$\nYükseklik: $h^2 = p \\cdot k$\nDik kenarlar: $b^2 = p \\cdot c$ ve $a^2 = k \\cdot c$\nAlan eşitliği: $a \\cdot b = c \\cdot h$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"3 19 218 137\" width=\"218\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"60.0,45.2 20.0,120.0 200.0,120.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"60.0\" y1=\"45.2\" x2=\"60.0\" y2=\"120.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><polyline points=\"55.8,53.1 63.7,57.4 67.9,49.4\" fill=\"none\" stroke-width=\"1.2\"/><polyline points=\"60.0,111.0 69.0,111.0 69.0,120.0\" fill=\"none\" stroke-width=\"1.2\"/><text x=\"60.0\" y=\"39.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"14.8\" y=\"133.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"209.7\" y=\"129.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"60.0\" y=\"136.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">H</text><text x=\"68.0\" y=\"90.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">h</text><text x=\"40.0\" y=\"110.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">p</text><text x=\"130.0\" y=\"110.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">k</text><text x=\"30.0\" y=\"78.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><text x=\"138.0\" y=\"76.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"110.0\" y=\"144.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text></svg>"] },
    { id: "gm8", ders: "TYT GEOMETRİ", konu: "Dik Üçgen ve Özel Üçgenler", baslik: "Özel Kenarlı Dik Üçgenler", formul: "3-4-5, 5-12-13, 8-15-17, 7-24-25 ve katları." },
    { id: "gm9", ders: "TYT GEOMETRİ", konu: "Dik Üçgen ve Özel Üçgenler", baslik: "30°-60°-90° Üçgeni", formul: "Kenarlar: $(a, \\ a\\sqrt{3}, \\ 2a)$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"15 23 169 127\" width=\"169\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"161.0,120.0 40.0,120.0 40.0,50.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><polyline points=\"49.0,120.0 49.0,111.0 40.0,111.0\" fill=\"none\" stroke-width=\"1.2\"/><text x=\"172.0\" y=\"124.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"29.0\" y=\"124.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"40.0\" y=\"43.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><path d=\"M135.0,120.0 A26,26 0 0 1 138.5,107.0\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"127.2\" y=\"114.9\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">30°</text><path d=\"M40.0,68.0 A18,18 0 0 0 55.6,59.0\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"53.5\" y=\"77.4\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">60°</text><text x=\"26.0\" y=\"88.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"100.0\" y=\"138.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a√3</text><text x=\"112.0\" y=\"76.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">2a</text></svg>"] },
    { id: "gm10", ders: "TYT GEOMETRİ", konu: "Dik Üçgen ve Özel Üçgenler", baslik: "45°-45°-90° ve 30°-30°-120° Üçgenleri", formul: "$45^\\circ$-$45^\\circ$-$90^\\circ$: $(a, \\ a, \\ a\\sqrt{2})$\n$30^\\circ$-$30^\\circ$-$120^\\circ$: $(a, \\ a, \\ a\\sqrt{3})$" },
    { id: "gm11", ders: "TYT GEOMETRİ", konu: "Dik Üçgen ve Özel Üçgenler", baslik: "15°-75°-90° Üçgeni", formul: "Hipotenüse inen yükseklik $h$ ise hipotenüs $= 4h$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-12 44 258 108\" width=\"258\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"196.6,70.0 10.0,120.0 210.0,120.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"196.6\" y1=\"70.0\" x2=\"196.6\" y2=\"120.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><polyline points=\"188.9,72.1 190.9,79.8 198.7,77.7\" fill=\"none\" stroke-width=\"1.2\"/><text x=\"196.6\" y=\"64.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"-0.6\" y=\"126.8\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"212.8\" y=\"134.6\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"196.6\" y=\"136.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">H</text><text x=\"64.0\" y=\"96.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">15°</text><text x=\"228.0\" y=\"108.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">75°</text><text x=\"185.0\" y=\"98.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">h</text><text x=\"110.0\" y=\"140.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">BC = 4h</text></svg>"] },
    { id: "gm12", ders: "TYT GEOMETRİ", konu: "Dik Üçgen ve Özel Üçgenler", baslik: "Muhteşem Üçlü", formul: "$V_a = \\frac{a}{2}$\nDik üçgende hipotenüse ait kenarortay, hipotenüsün yarısına eşittir.", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"3 21 218 129\" width=\"218\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"60.0,45.2 20.0,120.0 200.0,120.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"60.0\" y1=\"45.2\" x2=\"110.0\" y2=\"120.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><polyline points=\"55.8,53.1 63.7,57.4 67.9,49.4\" fill=\"none\" stroke-width=\"1.2\"/><circle cx=\"110.0\" cy=\"120.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"54.4\" y=\"40.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"14.8\" y=\"133.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"209.7\" y=\"129.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"116.7\" y=\"134.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><line x1=\"63.0\" y1=\"116.0\" x2=\"63.0\" y2=\"124.0\" stroke-width=\"1.4\"/><line x1=\"67.0\" y1=\"116.0\" x2=\"67.0\" y2=\"124.0\" stroke-width=\"1.4\"/><line x1=\"153.0\" y1=\"116.0\" x2=\"153.0\" y2=\"124.0\" stroke-width=\"1.4\"/><line x1=\"157.0\" y1=\"116.0\" x2=\"157.0\" y2=\"124.0\" stroke-width=\"1.4\"/><line x1=\"87.2\" y1=\"78.7\" x2=\"80.6\" y2=\"83.2\" stroke-width=\"1.4\"/><line x1=\"89.4\" y1=\"82.0\" x2=\"82.8\" y2=\"86.5\" stroke-width=\"1.4\"/><text x=\"65.0\" y=\"138.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a/2</text><text x=\"155.0\" y=\"138.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a/2</text><text x=\"66.0\" y=\"100.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a/2</text></svg>"] },
    { id: "gm13", ders: "TYT GEOMETRİ", konu: "Açıortay, Kenarortay ve Benzerlik", baslik: "İç Açıortay Teoremi", formul: "$\\frac{b}{c} = \\frac{n}{m}$\n$b, c$: yan kenarlar; $n, m$: tabanda ayrılan parçalar\nİç açıortay uzunluğu: $n_A^2 = b \\cdot c - m \\cdot n$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"2 -11 217 161\" width=\"217\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"100.0,15.0 20.0,120.0 200.0,120.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"100.0\" y1=\"15.0\" x2=\"105.8\" y2=\"120.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><path d=\"M89.1,29.3 A18,18 0 0 0 101.0,33.0\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><path d=\"M101.2,37.0 A22,22 0 0 0 115.2,30.9\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"99.5\" y=\"9.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"13.3\" y=\"132.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"207.6\" y=\"132.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"106.4\" y=\"136.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><text x=\"62.9\" y=\"138.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">m</text><text x=\"152.9\" y=\"138.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">n</text><text x=\"46.0\" y=\"62.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><text x=\"162.0\" y=\"62.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><text x=\"97.8\" y=\"80.0\" text-anchor=\"end\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">nA</text></svg>"] },
    { id: "gm14", ders: "TYT GEOMETRİ", konu: "Açıortay, Kenarortay ve Benzerlik", baslik: "Dış Açıortay Teoremi", formul: "$\\frac{b}{c} = \\frac{x}{x + a}$\n$x$: dış açıortayın taban uzantısını kestiği noktanın yakın köşeye uzaklığı", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"9 4 402 150\" width=\"300\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"165.0,35.0 30.0,120.0 190.0,120.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"190.0\" y1=\"120.0\" x2=\"389.9\" y2=\"120.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"165.0\" y1=\"35.0\" x2=\"389.9\" y2=\"120.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><text x=\"161.9\" y=\"28.4\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"20.7\" y=\"129.9\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"192.8\" y=\"133.6\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"400.1\" y=\"127.9\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><text x=\"90.0\" y=\"62.0\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><text x=\"190.0\" y=\"72.0\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><text x=\"110.0\" y=\"142.0\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"289.9\" y=\"142.0\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">x</text></svg>"] },
    { id: "gm15", ders: "TYT GEOMETRİ", konu: "Açıortay, Kenarortay ve Benzerlik", baslik: "Kenarortay ve Ağırlık Merkezi (G)", formul: "Ağırlık merkezi kenarortayı köşeden 2k, tabandan k olacak şekilde 2:1 oranında böler.\nKenarortay uzunluğu: $2V_a^2 = b^2 + c^2 - \\frac{a^2}{2}$\n3-1-2 kuralı: Orta taban ile kenarortay kesiştiğinde köşeden tabana doğru parçalar 3k, k, 2k oranında bölünür.", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"1 -11 217 159\" width=\"217\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"110.0,15.0 20.0,120.0 200.0,120.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"110.0\" y1=\"15.0\" x2=\"110.0\" y2=\"120.0\" stroke-width=\"1.6\"/><line x1=\"65.0\" y1=\"67.5\" x2=\"155.0\" y2=\"67.5\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><circle cx=\"110.0\" cy=\"67.5\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"110.0\" cy=\"85.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"110.0\" y=\"9.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"12.8\" y=\"132.4\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"207.2\" y=\"132.4\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"110.0\" y=\"136.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><text x=\"55.7\" y=\"67.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">E</text><text x=\"164.3\" y=\"67.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">F</text><text x=\"122.0\" y=\"66.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">K</text><text x=\"122.0\" y=\"92.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">G</text><text x=\"98.0\" y=\"44.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">3k</text><text x=\"98.0\" y=\"80.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">k</text><text x=\"98.0\" y=\"106.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">2k</text></svg>"] },
    { id: "gm16", ders: "TYT GEOMETRİ", konu: "Açıortay, Kenarortay ve Benzerlik", baslik: "Benzerlik Oranı (k)", formul: "Çevreler oranı: $k$\nYükseklik / açıortay / kenarortay oranı: $k$\nAlanlar oranı: $k^2$" },
    { id: "gm17", ders: "TYT GEOMETRİ", konu: "Üçgende Alan ve Açı-Kenar Bağıntıları", baslik: "Üçgen Eşitsizliği", formul: "$\\vert{}b - c\\vert{} < a < b + c$\nBir kenar, diğer iki kenarın farkının mutlak değerinden büyük, toplamından küçüktür." },
    { id: "gm18", ders: "TYT GEOMETRİ", konu: "Üçgende Alan ve Açı-Kenar Bağıntıları", baslik: "Açı Büyüklüğüne Göre Kenar Şartı", formul: "$\\hat{A} < 90^\\circ$ (dar açı) $\\implies a^2 < b^2 + c^2$\n$\\hat{A} > 90^\\circ$ (geniş açı) $\\implies a^2 > b^2 + c^2$" },
    { id: "gm19", ders: "TYT GEOMETRİ", konu: "Üçgende Alan ve Açı-Kenar Bağıntıları", baslik: "Temel Üçgen Alanı", formul: "$\\text{Alan} = \\frac{a \\cdot h_a}{2}$\n$a$: taban, $h_a$: o tabana ait yükseklik" },
    { id: "gm20", ders: "TYT GEOMETRİ", konu: "Üçgende Alan ve Açı-Kenar Bağıntıları", baslik: "Sinüslü Alan Formülü", formul: "$\\text{Alan} = \\frac{1}{2} \\cdot b \\cdot c \\cdot \\sin A$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"13 -1 199 147\" width=\"199\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"30.0,115.0 190.0,115.0 80.0,25.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M54.0,115.0 A24,24 0 0 0 41.7,94.0\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"58.4\" y=\"102.3\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">A</text><text x=\"24.7\" y=\"128.6\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"201.0\" y=\"119.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"85.3\" y=\"19.4\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"110.0\" y=\"134.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><text x=\"46.0\" y=\"64.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text></svg>"] },
    { id: "gm21", ders: "TYT GEOMETRİ", konu: "Üçgende Alan ve Açı-Kenar Bağıntıları", baslik: "Heron (U) Alan Formülü", formul: "$u = \\frac{a + b + c}{2}$ (yarı çevre)\n$\\text{Alan} = \\sqrt{u(u - a)(u - b)(u - c)}$" },
    { id: "gm22", ders: "TYT GEOMETRİ", konu: "Üçgende Alan ve Açı-Kenar Bağıntıları", baslik: "Teğet ve Çevrel Çember Yarıçaplarıyla Alan", formul: "İç teğet çember ($r$): $\\text{Alan} = u \\cdot r$\nÇevrel çember ($R$): $\\text{Alan} = \\frac{a \\cdot b \\cdot c}{4R}$" },
    { id: "gm23", ders: "TYT GEOMETRİ", konu: "Üçgende Alan ve Açı-Kenar Bağıntıları", baslik: "Eşkenar Üçgen", formul: "$a$: kenar uzunluğu\nYükseklik: $h = \\frac{a\\sqrt{3}}{2}$\nAlan: $\\frac{a^2\\sqrt{3}}{4}$" },
    { id: "gm24", ders: "TYT GEOMETRİ", konu: "Çokgenler ve Özel Dörtgenler", baslik: "n Kenarlı Dışbükey Çokgen", formul: "İç açılar toplamı: $(n - 2) \\cdot 180^\\circ$\nDış açılar toplamı: $360^\\circ$\nBir köşeden çizilen köşegen sayısı: $n - 3$\nToplam köşegen sayısı: $\\frac{n(n - 3)}{2}$\nDüzgün çokgende bir dış açı: $\\frac{360^\\circ}{n}$\nBir iç açı: $180^\\circ - \\text{Dış Açı}$" },
    { id: "gm25", ders: "TYT GEOMETRİ", konu: "Çokgenler ve Özel Dörtgenler", baslik: "Genel Dörtgen Alanı", formul: "$\\text{Alan} = \\frac{1}{2} \\cdot e \\cdot f \\cdot \\sin\\alpha$\n$e, f$: köşegenler, $\\alpha$: köşegenler arası açı\nKöşegenler dik kesişiyorsa: $\\text{Alan} = \\frac{e \\cdot f}{2}$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"8 -1 214 161\" width=\"214\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"30.0,100.0 130.0,135.0 200.0,45.0 70.0,25.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"30.0\" y1=\"100.0\" x2=\"200.0\" y2=\"45.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><line x1=\"130.0\" y1=\"135.0\" x2=\"70.0\" y2=\"25.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><text x=\"19.5\" y=\"107.4\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"135.3\" y=\"148.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"210.5\" y=\"45.6\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"64.7\" y=\"19.3\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><path d=\"M114.0,72.8 A16,16 0 0 0 91.1,63.7\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"108.0\" y=\"58.5\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text><text x=\"54.4\" y=\"102.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">e</text><text x=\"124.4\" y=\"114.4\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">f</text></svg>"] },
    { id: "gm26", ders: "TYT GEOMETRİ", konu: "Çokgenler ve Özel Dörtgenler", baslik: "Paralelkenar ve Eşkenar Dörtgen", formul: "Paralelkenar alanı: $a \\cdot h_a = b \\cdot h_b = a \\cdot b \\cdot \\sin\\alpha$\nEşkenar dörtgen alanı: $a \\cdot h = \\frac{e \\cdot f}{2}$" },
    { id: "gm27", ders: "TYT GEOMETRİ", konu: "Çokgenler ve Özel Dörtgenler", baslik: "Dikdörtgen ve Kare", formul: "Dikdörtgen alanı: $a \\cdot b$\nDikdörtgen çevresi: $2(a + b)$\nKare alanı: $a^2 = \\frac{e^2}{2}$\nKare köşegeni: $e = a\\sqrt{2}$" },
    { id: "gm28", ders: "TYT GEOMETRİ", konu: "Çokgenler ve Özel Dörtgenler", baslik: "Yamuk", formul: "$a$: alt taban, $c$: üst taban, $h$: yükseklik\nOrta taban uzunluğu: $\\frac{a + c}{2}$\nKöşegenlerin orta noktaları arası uzaklık: $\\frac{\\vert{}a - c\\vert{}}{2}$\nAlan: $\\left(\\frac{a + c}{2}\\right) \\cdot h$\nİkizkenar yamukta köşegenler dik kesişiyorsa: $h = \\frac{a + c}{2}$ ve $\\text{Alan} = h^2$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-1 11 222 159\" width=\"222\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"20.0,120.0 200.0,120.0 150.0,40.0 60.0,40.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"40.0\" y1=\"80.0\" x2=\"175.0\" y2=\"80.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><line x1=\"20.0\" y1=\"120.0\" x2=\"150.0\" y2=\"40.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"200.0\" y1=\"120.0\" x2=\"60.0\" y2=\"40.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><circle cx=\"85.0\" cy=\"80.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"130.0\" cy=\"80.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"10.6\" y=\"129.8\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"209.6\" y=\"129.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"159.4\" y=\"38.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"50.4\" y=\"38.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><text x=\"30.0\" y=\"84.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">E</text><text x=\"185.0\" y=\"84.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">F</text><text x=\"85.0\" y=\"72.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">K</text><text x=\"131.0\" y=\"72.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">L</text><text x=\"110.0\" y=\"138.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"105.0\" y=\"31.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><text x=\"110.0\" y=\"158.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">KL = |a − c| / 2</text></svg>"] },
    { id: "gm29", ders: "TYT GEOMETRİ", konu: "Çokgenler ve Özel Dörtgenler", baslik: "Deltoid", formul: "Köşegenleri dik kesişir.\n$\\text{Alan} = \\frac{e \\cdot f}{2}$" },
    { id: "gm30", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Çemberde Açılar", formul: "Merkez açı: $\\text{Gördüğü yay ölçüsü}$\nÇevre açı ve teğet-kiriş açı: $\\frac{\\text{Gördüğü Yay}}{2}$\nKirişler dörtgeninde karşılıklı açıların toplamı: $180^\\circ$" },
    { id: "gm31", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Çemberde İç Açı", formul: "$\\alpha = \\frac{\\text{Gördüğü İki Yayın Toplamı}}{2}$\nÇember içinde kesişen iki kirişin yaptığı açıdır.", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"27 3 156 164\" width=\"156\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><circle cx=\"110.0\" cy=\"85.0\" r=\"65\" fill=\"none\" stroke-width=\"1.8\"/><line x1=\"48.9\" y1=\"107.2\" x2=\"159.8\" y2=\"43.2\" stroke-width=\"1.6\"/><line x1=\"77.5\" y1=\"28.7\" x2=\"142.5\" y2=\"141.3\" stroke-width=\"1.6\"/><text x=\"38.6\" y=\"115.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"168.2\" y=\"40.1\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"72.0\" y=\"23.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"148.0\" y=\"154.8\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><circle cx=\"104.4\" cy=\"75.2\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"117.4\" y=\"79.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">P</text><path d=\"M91.4,82.7 A15,15 0 0 1 96.9,62.2\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"81.2\" y=\"73.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text></svg>"] },
    { id: "gm32", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Çemberde Dış Açı", formul: "$\\alpha = \\frac{\\text{Büyük Yay} - \\text{Küçük Yay}}{2}$\nÇember dışında kesişen iki kesen veya teğetin yaptığı açıdır.", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"27 3 236 164\" width=\"236\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><circle cx=\"90.0\" cy=\"85.0\" r=\"55\" fill=\"none\" stroke-width=\"1.8\"/><line x1=\"240.0\" y1=\"85.0\" x2=\"88.9\" y2=\"30.0\" stroke-width=\"1.6\"/><line x1=\"240.0\" y1=\"85.0\" x2=\"88.9\" y2=\"140.0\" stroke-width=\"1.6\"/><text x=\"133.4\" y=\"39.3\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"88.7\" y=\"23.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"133.4\" y=\"138.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"88.7\" y=\"155.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><text x=\"252.0\" y=\"89.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">P</text><path d=\"M215.6,76.1 A26,26 0 0 0 215.6,93.9\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"205.0\" y=\"89.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text></svg>"] },
    { id: "gm33", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "İç Kuvvet (Kesişen İki Kiriş)", formul: "$a \\cdot b = c \\cdot d$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"27 3 156 164\" width=\"156\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><circle cx=\"110.0\" cy=\"85.0\" r=\"65\" fill=\"none\" stroke-width=\"1.8\"/><line x1=\"48.9\" y1=\"107.2\" x2=\"159.8\" y2=\"43.2\" stroke-width=\"1.6\"/><line x1=\"77.5\" y1=\"28.7\" x2=\"142.5\" y2=\"141.3\" stroke-width=\"1.6\"/><text x=\"38.6\" y=\"115.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"168.2\" y=\"40.1\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"72.0\" y=\"23.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"148.0\" y=\"154.8\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><circle cx=\"104.4\" cy=\"75.2\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"117.4\" y=\"79.2\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">P</text><text x=\"82.1\" y=\"104.8\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"137.6\" y=\"72.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><text x=\"81.4\" y=\"61.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><text x=\"133.0\" y=\"106.8\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">d</text></svg>"] },
    { id: "gm34", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Dış Kuvvet (Dışarıdan İki Kesen)", formul: "$a \\cdot (a + b) = c \\cdot (c + d)$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"27 3 236 164\" width=\"236\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><circle cx=\"90.0\" cy=\"85.0\" r=\"55\" fill=\"none\" stroke-width=\"1.8\"/><line x1=\"240.0\" y1=\"85.0\" x2=\"88.9\" y2=\"30.0\" stroke-width=\"1.6\"/><line x1=\"240.0\" y1=\"85.0\" x2=\"88.9\" y2=\"140.0\" stroke-width=\"1.6\"/><text x=\"133.4\" y=\"39.3\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"88.7\" y=\"23.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"133.4\" y=\"138.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">C</text><text x=\"88.7\" y=\"155.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">D</text><text x=\"252.0\" y=\"89.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">P</text><text x=\"186.8\" y=\"57.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"103.8\" y=\"51.1\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><text x=\"186.8\" y=\"120.1\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><text x=\"103.8\" y=\"126.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">d</text></svg>"] },
    { id: "gm35", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Teğet-Kesen Kuvveti", formul: "$t^2 = a \\cdot (a + b)$\n$t$: teğet uzunluğu", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"27 18 236 135\" width=\"236\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><circle cx=\"90.0\" cy=\"90.0\" r=\"55\" fill=\"none\" stroke-width=\"1.8\"/><line x1=\"240.0\" y1=\"120.0\" x2=\"119.5\" y2=\"43.6\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><line x1=\"240.0\" y1=\"120.0\" x2=\"51.1\" y2=\"128.9\" stroke-width=\"1.6\"/><text x=\"251.8\" y=\"126.4\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">P</text><text x=\"125.3\" y=\"38.3\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">T</text><text x=\"140.9\" y=\"136.1\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"43.3\" y=\"140.7\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><text x=\"185.7\" y=\"73.8\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">t</text><text x=\"186.2\" y=\"139.5\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"91.2\" y=\"119.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text></svg>"] },
    { id: "gm36", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Teğetler Dörtgeni", formul: "Karşılıklı kenar uzunlukları toplamı eşittir: $a + c = b + d$" },
    { id: "gm37", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Daire Çevre ve Alan", formul: "$r$: yarıçap, $\\alpha$: merkez açı\nDaire çevresi: $2\\pi r$\nYay uzunluğu: $2\\pi r \\cdot \\frac{\\alpha}{360^\\circ}$\nDaire alanı: $\\pi r^2$\nDaire dilimi alanı: $\\pi r^2 \\cdot \\frac{\\alpha}{360^\\circ} = \\frac{\\text{Yay Uzunluğu} \\cdot r}{2}$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"29 -2 144 140\" width=\"144\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><line x1=\"50.0\" y1=\"110.0\" x2=\"150.0\" y2=\"110.0\" stroke-width=\"1.6\"/><line x1=\"50.0\" y1=\"110.0\" x2=\"100.0\" y2=\"23.4\" stroke-width=\"1.6\"/><path d=\"M150.0,110.0 A100,100 0 0 0 100.0,23.4\" fill=\"none\" stroke-width=\"1.8\"/><text x=\"40.0\" y=\"114.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">O</text><text x=\"161.0\" y=\"114.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A</text><text x=\"105.5\" y=\"17.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B</text><path d=\"M72.0,110.0 A22,22 0 0 0 61.0,90.9\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"76.8\" y=\"98.5\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text><text x=\"100.0\" y=\"126.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">r</text><text x=\"68.0\" y=\"68.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">r</text></svg>"] },
    { id: "gm38", ders: "TYT GEOMETRİ", konu: "Çember ve Daire", baslik: "Daire Halkası", formul: "$\\text{Alan} = \\pi(R^2 - r^2)$\n$R$: dış yarıçap, $r$: iç yarıçap" },
    { id: "gm39", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Prizmalar Genel (Dik Prizma)", formul: "Hacim: $V = \\text{Taban Alanı} \\cdot h$\nYanal alan: $\\text{Taban Çevresi} \\cdot h$\nTüm alan: $\\text{Yanal Alan} + 2 \\cdot \\text{Taban Alanı}$" },
    { id: "gm40", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Dikdörtgenler Prizması", formul: "$a, b, c$: ayrıtlar\nHacim: $V = a \\cdot b \\cdot c$\nYüzey alanı: $2(ab + ac + bc)$\nCisim köşegeni: $e = \\sqrt{a^2 + b^2 + c^2}$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"7 27 176 131\" width=\"176\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><polygon points=\"30.0,130.0 130.0,130.0 130.0,70.0 30.0,70.0\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><polyline points=\"30.0,70.0 75.0,35.0 175.0,35.0 130.0,70.0\" fill=\"none\" stroke-width=\"1.6\"/><line x1=\"130.0\" y1=\"130.0\" x2=\"175.0\" y2=\"95.0\" stroke-width=\"1.6\"/><line x1=\"175.0\" y1=\"35.0\" x2=\"175.0\" y2=\"95.0\" stroke-width=\"1.6\"/><line x1=\"30.0\" y1=\"130.0\" x2=\"75.0\" y2=\"95.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"75.0\" y1=\"95.0\" x2=\"175.0\" y2=\"95.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"75.0\" y1=\"95.0\" x2=\"75.0\" y2=\"35.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"30.0\" y1=\"130.0\" x2=\"175.0\" y2=\"95.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"30.0\" y1=\"130.0\" x2=\"175.0\" y2=\"35.0\" stroke-width=\"2\" stroke=\"var(--t1,#0d9488)\"/><text x=\"80.0\" y=\"146.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">a</text><text x=\"160.0\" y=\"118.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">b</text><text x=\"18.0\" y=\"100.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">c</text><text x=\"100.0\" y=\"92.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">e</text></svg>"] },
    { id: "gm41", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Küp", formul: "$a$: bir ayrıt\nHacim: $V = a^3$\nYüzey alanı: $6a^2$\nYüzey köşegeni: $a\\sqrt{2}$\nCisim köşegeni: $a\\sqrt{3}$" },
    { id: "gm42", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Dik Dairesel Silindir", formul: "$r$: taban yarıçapı, $h$: yükseklik\nHacim: $V = \\pi r^2 h$\nYanal alan: $2\\pi r h$\nTüm alan: $2\\pi r h + 2\\pi r^2$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"12 -5 251 155\" width=\"251\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><ellipse cx=\"60.0\" cy=\"30.0\" rx=\"40\" ry=\"12\" fill=\"none\" stroke-width=\"1.6\"/><line x1=\"20.0\" y1=\"30.0\" x2=\"20.0\" y2=\"120.0\" stroke-width=\"1.6\"/><line x1=\"100.0\" y1=\"30.0\" x2=\"100.0\" y2=\"120.0\" stroke-width=\"1.6\"/><path d=\"M20.0,120.0 A40,12 0 0 0 100.0,120.0\" fill=\"none\" stroke-width=\"1.6\"/><path d=\"M20.0,120.0 A40,12 0 0 1 100.0,120.0\" fill=\"none\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"60.0\" y1=\"30.0\" x2=\"100.0\" y2=\"30.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><text x=\"80.0\" y=\"15.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">r</text><line x1=\"114.0\" y1=\"30.0\" x2=\"114.0\" y2=\"120.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><text x=\"126.0\" y=\"75.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">h</text><polygon points=\"140.0,50.0 240.0,50.0 240.0,120.0 140.0,120.0\" fill=\"none\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><text x=\"190.0\" y=\"44.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">2πr</text><text x=\"252.0\" y=\"90.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">h</text><text x=\"190.0\" y=\"138.0\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">Yanal yüzey açınımı</text></svg>"] },
    { id: "gm43", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Piramitler Genel (Dik Piramit)", formul: "Hacim: $V = \\frac{1}{3} \\cdot \\text{Taban Alanı} \\cdot h$\nTüm alan: $\\text{Taban Alanı} + \\text{Yan Yüzey Alanları}$" },
    { id: "gm44", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Dik Dairesel Koni", formul: "$r$: taban yarıçapı, $h$: yükseklik, $l$: ana doğru\nAna doğru: $l^2 = r^2 + h^2$\nHacim: $V = \\frac{1}{3} \\pi r^2 h$\nYanal alan: $\\pi r l$\nTüm alan: $\\pi r l + \\pi r^2$\nAçınım merkez açısı: $\\frac{r}{l} = \\frac{\\alpha}{360^\\circ}$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"17 7 258 128\" width=\"258\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><path d=\"M25.0,115.0 A45,12 0 0 0 115.0,115.0\" fill=\"none\" stroke-width=\"1.6\"/><path d=\"M25.0,115.0 A45,12 0 0 1 115.0,115.0\" fill=\"none\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><line x1=\"70.0\" y1=\"15.0\" x2=\"25.0\" y2=\"115.0\" stroke-width=\"1.6\"/><line x1=\"70.0\" y1=\"15.0\" x2=\"115.0\" y2=\"115.0\" stroke-width=\"1.6\"/><line x1=\"70.0\" y1=\"15.0\" x2=\"70.0\" y2=\"115.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\" stroke=\"var(--t1,#0d9488)\"/><line x1=\"70.0\" y1=\"115.0\" x2=\"115.0\" y2=\"115.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><text x=\"62.0\" y=\"70.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">h</text><text x=\"124.0\" y=\"119.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">r</text><text x=\"108.0\" y=\"58.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">l</text><line x1=\"200.0\" y1=\"25.0\" x2=\"267.2\" y2=\"44.5\" stroke-width=\"1.6\"/><line x1=\"200.0\" y1=\"25.0\" x2=\"132.8\" y2=\"44.5\" stroke-width=\"1.6\"/><path d=\"M132.8,44.5 A70,70 0 0 0 267.2,44.5\" fill=\"none\" stroke-width=\"1.8\"/><text x=\"230.0\" y=\"55.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">l</text><path d=\"M178.9,31.1 A22,22 0 0 0 221.1,31.1\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"200.0\" y=\"60.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text><text x=\"200.0\" y=\"111.0\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">Yanal yüzey açınımı</text></svg>"] },
    { id: "gm45", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Küre", formul: "$r$: yarıçap\nHacim: $V = \\frac{4}{3} \\pi r^3$\nYüzey alanı: $4\\pi r^2$" },
    { id: "gm46", ders: "TYT GEOMETRİ", konu: "Katı Cisimler", baslik: "Benzer Katı Cisimlerde Oran", formul: "$k$: benzerlik oranı\nAlanlar oranı: $k^2$\nHacimler oranı: $k^3$" },
    { id: "gm47", ders: "AYT GEOMETRİ", konu: "Analitik Geometri (Nokta ve Doğru)", baslik: "İki Nokta Arası Uzaklık", formul: "$A(x_1, y_1)$ ve $B(x_2, y_2)$ için:\n$\\vert{}AB\\vert{} = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$" },
    { id: "gm48", ders: "AYT GEOMETRİ", konu: "Analitik Geometri (Nokta ve Doğru)", baslik: "Orta Nokta ve Ağırlık Merkezi", formul: "$AB$ orta noktası: $C\\left(\\frac{x_1 + x_2}{2}, \\ \\frac{y_1 + y_2}{2}\\right)$\n$ABC$ ağırlık merkezi: $G\\left(\\frac{x_1 + x_2 + x_3}{3}, \\ \\frac{y_1 + y_2 + y_3}{3}\\right)$" },
    { id: "gm49", ders: "AYT GEOMETRİ", konu: "Analitik Geometri (Nokta ve Doğru)", baslik: "Doğru Parçasını Belli Oranda Bölen Nokta", formul: "$A(x_1, y_1)$ ve $B(x_2, y_2)$ arasında $\\frac{\\vert{}AC\\vert{}}{\\vert{}CB\\vert{}} = \\frac{k}{m}$ ise:\nToplam apsis ve ordinat değişimi (k + m) parçaya bölünerek orantılı ilerlenir." },
    { id: "gm50", ders: "AYT GEOMETRİ", konu: "Analitik Geometri (Nokta ve Doğru)", baslik: "Eğim (m) ve İki Noktası Bilinen Doğrunun Eğimi", formul: "Eğim açısı $\\alpha$ (x ekseniyle pozitif yönde yapılan açı): $m = \\tan\\alpha$\nİki noktadan eğim: $m = \\frac{y_2 - y_1}{x_2 - x_1}$ ($x_1 \\neq x_2$)", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-18 -7 267 150\" width=\"267\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><line x1=\"15.0\" y1=\"125.0\" x2=\"230.0\" y2=\"125.0\" stroke-width=\"1.2\"/><line x1=\"15.0\" y1=\"125.0\" x2=\"15.0\" y2=\"10.0\" stroke-width=\"1.2\"/><text x=\"238.0\" y=\"128.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">x</text><text x=\"8.0\" y=\"12.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">y</text><line x1=\"0.0\" y1=\"125.0\" x2=\"10.0\" y2=\"125.0\" stroke-width=\"0\"/><line x1=\"-9.7\" y1=\"134.8\" x2=\"194.3\" y2=\"32.8\" stroke-width=\"2\" stroke=\"var(--t1,#0d9488)\"/><circle cx=\"70.0\" cy=\"95.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"180.0\" cy=\"40.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"86.0\" y=\"115.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">A(x₁, y₁)</text><text x=\"174.0\" y=\"22.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">B(x₂, y₂)</text><text x=\"202.0\" y=\"58.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">d</text><path d=\"M36.0,125.0 A26,26 0 0 0 33.3,113.4\" fill=\"none\" stroke-width=\"1.3\" stroke=\"var(--t1,#0d9488)\"/><text x=\"44.1\" y=\"121.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">α</text></svg>"] },
    { id: "gm51", ders: "AYT GEOMETRİ", konu: "Analitik Geometri (Nokta ve Doğru)", baslik: "Doğru Denklemleri", formul: "Bir noktası ve eğimi bilinen: $y - y_1 = m(x - x_1)$\nEğimi ve y eksenini kestiği yer $(0, n)$ bilinen: $y = mx + n$\nEksenleri $(a, 0)$ ve $(0, b)$ noktalarında kesen: $\\frac{x}{a} + \\frac{y}{b} = 1$\nKapalı denklemde eğim: $ax + by + c = 0 \\implies m = -\\frac{a}{b}$" },
    { id: "gm52", ders: "AYT GEOMETRİ", konu: "Analitik Geometri (Nokta ve Doğru)", baslik: "İki Doğrunun Birbirine Göre Durumları", formul: "$d_1: a_1x + b_1y + c_1 = 0, \\quad d_2: a_2x + b_2y + c_2 = 0$\nParalel ($d_1 \\parallel d_2$): $m_1 = m_2$ veya $\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2}$\nÇakışık: $\\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2}$\nDik kesişen ($d_1 \\perp d_2$): $m_1 \\cdot m_2 = -1$" },
    { id: "gm53", ders: "AYT GEOMETRİ", konu: "Analitik Geometri (Nokta ve Doğru)", baslik: "Uzaklık Formülleri", formul: "$P(x_0, y_0)$ noktasının $ax + by + c = 0$ doğrusuna uzaklığı:\n$h = \\frac{\\vert{}a x_0 + b y_0 + c\\vert{}}{\\sqrt{a^2 + b^2}}$\nParalel iki doğru ($ax + by + c_1 = 0$ ve $ax + by + c_2 = 0$) arası uzaklık:\n$h = \\frac{\\vert{}c_1 - c_2\\vert{}}{\\sqrt{a^2 + b^2}}$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"17 1 206 132\" width=\"206\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><line x1=\"25.0\" y1=\"125.0\" x2=\"215.0\" y2=\"60.0\" stroke-width=\"2\"/><line x1=\"70.0\" y1=\"30.0\" x2=\"94.4\" y2=\"101.3\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\" stroke=\"var(--t1,#0d9488)\"/><polyline points=\"91.8,93.7 99.4,91.1 101.9,98.7\" fill=\"none\" stroke-width=\"1.2\"/><circle cx=\"70.0\" cy=\"30.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"70.0\" y=\"20.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">P(x₀, y₀)</text><text x=\"70.2\" y=\"65.6\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">h</text><text x=\"150.0\" y=\"120.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">ax + by + c = 0</text></svg>"] },
    { id: "gm54", ders: "AYT GEOMETRİ", konu: "Dönüşüm Geometrisi", baslik: "Öteleme", formul: "$P(x, y)$ noktası $a$ birim sağa, $b$ birim yukarı ötelenirse:\n$P^\\prime(x + a, \\ y + b)$" },
    { id: "gm55", ders: "AYT GEOMETRİ", konu: "Dönüşüm Geometrisi", baslik: "Noktanın Eksenlere ve Doğrulara Göre Simetrisi", formul: "$P(x, y)$ için:\n$x$ eksenine göre: $(x, -y)$\n$y$ eksenine göre: $(-x, y)$\nOrijine göre: $(-x, -y)$\n$y = x$ doğrusuna göre: $(y, x)$\n$y = -x$ doğrusuna göre: $(-y, -x)$\n$x = a$ doğrusuna göre: $(2a - x, \\ y)$\n$y = b$ doğrusuna göre: $(x, \\ 2b - y)$\n$K(a, b)$ noktasına göre: $(2a - x, \\ 2b - y)$" },
    { id: "gm56", ders: "AYT GEOMETRİ", konu: "Dönüşüm Geometrisi", baslik: "Orijin Etrafında Pozitif Yönde Döndürme", formul: "Saat yönünün tersi, P(x, y) için:\n$90^\\circ$: $(-y, x)$\n$180^\\circ$: $(-x, -y)$ (orijine göre simetri ile aynıdır)\n$270^\\circ$: $(y, -x)$\nGenel $\\alpha$ açısı: $(x\\cos\\alpha - y\\sin\\alpha, \\ x\\sin\\alpha + y\\cos\\alpha)$" },
    { id: "gm57", ders: "AYT GEOMETRİ", konu: "Çemberin Analitiği", baslik: "Çember Denklemleri", formul: "$M(a, b)$: merkez, $r$: yarıçap\nStandart denklem: $(x - a)^2 + (y - b)^2 = r^2$\nMerkezil çember ($M(0, 0)$): $x^2 + y^2 = r^2$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-1 -7 251 167\" width=\"251\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><line x1=\"20.0\" y1=\"135.0\" x2=\"230.0\" y2=\"135.0\" stroke-width=\"1.2\"/><line x1=\"20.0\" y1=\"135.0\" x2=\"20.0\" y2=\"10.0\" stroke-width=\"1.2\"/><text x=\"238.0\" y=\"138.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">x</text><text x=\"12.0\" y=\"12.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">y</text><circle cx=\"110.0\" cy=\"75.0\" r=\"50\" fill=\"none\" stroke-width=\"1.8\"/><line x1=\"110.0\" y1=\"75.0\" x2=\"148.3\" y2=\"42.9\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><circle cx=\"110.0\" cy=\"75.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><circle cx=\"148.3\" cy=\"42.9\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><line x1=\"110.0\" y1=\"75.0\" x2=\"110.0\" y2=\"135.0\" stroke-width=\"1.1\" stroke-dasharray=\"4 3\"/><line x1=\"110.0\" y1=\"75.0\" x2=\"20.0\" y2=\"75.0\" stroke-width=\"1.1\" stroke-dasharray=\"4 3\"/><text x=\"84.0\" y=\"67.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">M(a, b)</text><text x=\"174.3\" y=\"36.9\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">P(x, y)</text><text x=\"127.2\" y=\"50.9\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">r</text><text x=\"110.0\" y=\"148.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">a</text><text x=\"10.0\" y=\"79.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">b</text></svg>"] },
    { id: "gm58", ders: "AYT GEOMETRİ", konu: "Çemberin Analitiği", baslik: "Genel Çember Denklemi", formul: "$x^2 + y^2 + Dx + Ey + F = 0$\nMerkez: $M\\left(-\\frac{D}{2}, \\ -\\frac{E}{2}\\right)$\nYarıçap: $r = \\frac{1}{2}\\sqrt{D^2 + E^2 - 4F}$\nÇember olması için $D^2 + E^2 - 4F > 0$ olmalı ve $xy$ li terim bulunmamalıdır." },
    { id: "gm59", ders: "AYT GEOMETRİ", konu: "Çemberin Analitiği", baslik: "Doğru ile Çemberin Durumu", formul: "$d$: merkezin doğruya uzaklığı, $r$: yarıçap\n$d > r \\implies$ Doğru çemberi kesmez.\n$d = r \\implies$ Doğru çembere teğettir.\n$d < r \\implies$ Doğru çemberi iki farklı noktada keser.\nKiriş uzunluğu: $2\\sqrt{r^2 - d^2}$", sekil: ["<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"7 17 186 159\" width=\"186\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" font-family=\"inherit\"><circle cx=\"100.0\" cy=\"80.0\" r=\"55\" fill=\"none\" stroke-width=\"1.8\"/><line x1=\"15.0\" y1=\"110.0\" x2=\"185.0\" y2=\"110.0\" stroke-width=\"2\"/><line x1=\"100.0\" y1=\"80.0\" x2=\"100.0\" y2=\"110.0\" stroke-width=\"1.6\" stroke=\"var(--t1,#0d9488)\"/><polyline points=\"100.0,103.0 107.0,103.0 107.0,110.0\" fill=\"none\" stroke-width=\"1.2\"/><line x1=\"100.0\" y1=\"80.0\" x2=\"146.1\" y2=\"110.0\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><circle cx=\"100.0\" cy=\"80.0\" r=\"2.4\" stroke=\"none\" fill=\"currentColor\"/><text x=\"100.0\" y=\"74.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">M</text><text x=\"92.0\" y=\"96.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">d</text><text x=\"133.0\" y=\"93.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">r</text><text x=\"123.0\" y=\"124.0\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" stroke=\"none\" fill=\"var(--t1,#0d9488)\">x</text><text x=\"100.0\" y=\"164.0\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" stroke=\"none\" fill=\"currentColor\">x = √(r² − d²)</text></svg>"] },
  ];

  // Konu başlıkları (ders → konu). Hazır formüllerde konu yoksa buradan, kişisel formüllerde kullanıcının seçtiğinden gelir.
  var KONU = {
    fz1: 'Vektörler', fz2: 'Hareket', fz3: 'Kuvvet, Tork ve Denge', fz4: 'Basit Makineler',
    fz5: "Newton'ın Hareket Yasaları", fz6: 'Hareket', fz7: 'Atışlar',
    fz8: 'İş, Güç ve Enerji', fz9: 'İtme ve Momentum',
    fz10: 'Elektrik Alan ve Potansiyel', fz11: 'Elektrik Alan ve Potansiyel', fz12: 'Paralel Levhalar ve Sığa',
    fz13: 'Manyetik Alan ve Manyetik Kuvvet', fz14: 'Manyetik Alan ve Manyetik Kuvvet',
    fz15: 'İndüksiyon, Alternatif Akım ve Transformatörler', fz16: 'İndüksiyon, Alternatif Akım ve Transformatörler',
    fz17: 'Çembersel Hareket', fz18: 'Dönme, Yuvarlanma ve Açısal Momentum',
    fz19: 'Kütle Çekim ve Kepler Yasaları', fz20: 'Basit Harmonik Hareket',
    fz21: 'Dalga Mekaniği ve Elektromanyetik Dalgalar', fz22: 'Dalga Mekaniği ve Elektromanyetik Dalgalar', fz23: 'Dalga Mekaniği ve Elektromanyetik Dalgalar', fz24: 'Dalga Mekaniği ve Elektromanyetik Dalgalar', fz25: 'Dalga Mekaniği ve Elektromanyetik Dalgalar',
    fz26: 'Atom Modelleri', fz27: 'Radyoaktivite ve Kara Cisim Işıması',
    fz28: 'Fotoelektrik Olay ve Compton Olayı', fz29: 'Fotoelektrik Olay ve Compton Olayı'
  };


  var FAV = 'nk_fav_formul';

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function toast(m, err) { try { showToast(m, !!err); } catch (e) {} }
  function norm(s) {
    return String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  }
  function pretty(c) {
    return String(c).toLocaleLowerCase('tr-TR').split(' ').map(function (w) {
      return /^(tyt|ayt)$/.test(w) ? w.toUpperCase() : w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1);
    }).join(' ');
  }
  /* ---------- KaTeX (uygulamayla birlikte, internetsiz çalışır) ---------- */
  var kx = { st: 0 };   // 0 yüklenmedi, 1 yükleniyor, 2 hazır, 3 hata
  function loadKatex() {
    if (window.katex) { kx.st = 2; return; }
    if (kx.st) return;
    kx.st = 1;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'katex/katex.min.css'; document.head.appendChild(l);
    var sc = document.createElement('script'); sc.src = 'katex/katex.min.js';
    sc.onload = function () { kx.st = 2; try { if (host() && host().offsetParent !== null) list(); } catch (e) {} };
    sc.onerror = function () { kx.st = 3; };
    document.head.appendChild(sc);
  }
  function plainTex(t) { return t.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\(cdot|times)/g, '·').replace(/\\([a-zA-Z]+)/g, '$1').replace(/[{}]/g, ''); }
  // "Etiket: $formül$ (not)" biçimindeki satırı çizer; $...$ arası matematik olarak gösterilir.
  // $ olmayan ama matematik gibi görünen satırlar (ör. F = m \\cdot a) otomatik matematik sayılır.
  function mathHtml(tex) {
    var m = el('span', 'font-size:1.1em');
    if (kx.st === 2 && window.katex) {
      try { m.innerHTML = window.katex.renderToString(tex, { throwOnError: false, displayMode: false }); }
      catch (e) { m.textContent = plainTex(tex); }
    } else m.textContent = plainTex(tex);
    return m;
  }
  // Uzun formüller satır kırmasın: tek satırda kalır, sığmıyorsa yazı küçülür (en fazla 11px'e kadar), yine sığmazsa kaydırılır.
  (function () {
    var st = document.createElement('style');
    st.textContent = '.nk-fm-row .katex{white-space:nowrap}';
    document.head.appendChild(st);
  })();
  function fitRow(row) {
    if (!row.clientWidth) return;
    var fs = 16;
    row.style.fontSize = fs + 'px';
    while (fs > 11 && row.scrollWidth > row.clientWidth + 1) { fs -= 1; row.style.fontSize = fs + 'px'; }
  }
  var fitQ = [];
  function watchFit(root) {
    root.querySelectorAll('.nk-fm-row').forEach(function (r) { fitQ.push(r); });
  }
  function flushFit() {
    var q = fitQ; fitQ = [];
    requestAnimationFrame(function () { q.forEach(function (r) { if (r.isConnected) fitRow(r); }); });
  }
  function renderLine(line) {
    var d = el('div', 'margin-top:8px;color:var(--ta,#0f766e);font-weight:600;max-width:100%');
    var text = String(line).trim();
    if (text.indexOf('$') < 0 && /[\\^_=]/.test(text)) {
      var lm = text.match(/^([^=\\^_{}]{1,80}?):\s+(.*)$/);
      text = lm ? lm[1] + ': $' + lm[2] + '$' : '$' + text + '$';
    }
    var parts = text.split('$');
    if (parts.length < 3) { d.style.cssText += ';font-size:15px;line-height:1.6;white-space:pre-wrap;word-break:break-word'; d.textContent = text; return d; }
    var label = '';
    if (parts[0].trim()) { label = parts[0].trim().replace(/:$/, ''); }
    if (label) d.appendChild(el('div', 'font-size:11px;font-weight:700;color:#64748b;margin-bottom:1px', label));
    var row = el('div', 'font-size:16px;line-height:1.5;overflow-x:auto;overflow-y:hidden');
    row.className = 'nk-fm-row';
    for (var i = 1; i < parts.length; i++) {
      if (i % 2 === 1) { if (parts[i]) row.appendChild(mathHtml(parts[i])); }
      else if (parts[i].trim()) row.appendChild(el('span', 'color:var(--nk-mute,#475569);font-weight:600;font-size:13px', parts[i]));
    }
    d.appendChild(row);
    return d;
  }
  function favs() { try { return JSON.parse(localStorage.getItem(FAV) || '{}') || {}; } catch (e) { return {}; } }
  function setFav(id, on) { var f = favs(); if (on) f[id] = 1; else delete f[id]; try { localStorage.setItem(FAV, JSON.stringify(f)); } catch (e) {} }

  function userList() {
    if (!Array.isArray(appState.formuller)) appState.formuller = [];
    return appState.formuller;
  }
  function courses() {
    var c = Object.keys((appState && appState.categories) || {});
    BUILTIN.forEach(function (f) { if (c.indexOf(f.ders) < 0) c.push(f.ders); });
    userList().forEach(function (f) { if (!f.deleted && c.indexOf(f.ders) < 0) c.push(f.ders); });
    return c;
  }
  function all() {
    var mine = userList().filter(function (f) { return !f.deleted; }).map(function (f) { return Object.assign({ mine: true }, f); });
    return BUILTIN.map(function (f) { return Object.assign({ mine: false, konu: KONU[f.id] || '' }, f); }).concat(mine);
  }

  /* ---------- Sekme (denemeler gibi) ---------- */
  var state = { q: '', course: '', konu: '' };
  function host() { return document.getElementById('formul-root'); }

  function open() {
    loadKatex();
    state.q = ''; state.course = ''; state.konu = '';
    try { switchTab('formul'); } catch (e) {}
  }
  function render() { loadKatex(); paint(); }
  // KaTeX'i uygulama boştayken önceden yükle; sekme ilk açılışta beklemesin
  try { if ('requestIdleCallback' in window) requestIdleCallback(loadKatex, { timeout: 4000 }); else setTimeout(loadKatex, 2500); } catch (e) {}

  function paint() {
    var root = host();
    if (!root) return;
    var oldList = root.querySelector('#nk-fm-list');
    root.innerHTML = '';

    // Diğer sekmelerle aynı başlık: ikon + Sora yazı tipi
    var head = document.createElement('div');
    head.className = 'flex justify-between items-center border-b border-slate-200 pb-2';
    head.style.marginBottom = '12px';
    var h2 = document.createElement('h2');
    h2.className = 'text-xl font-semibold text-slate-800 flex items-center gap-2 font-display tracking-tight';
    h2.innerHTML = '<svg class="w-6 h-6 fill-current text-teal-600" viewBox="0 0 24 24"><path d="M18 4H6v2l6.5 6L6 18v2h12v-3h-7l5-5-5-5h7z"/></svg>Formüller';
    head.appendChild(h2);
    root.appendChild(head);

    var inp = el('input', 'width:100%;border:1px solid var(--nk-line2,#cbd5e1);border-radius:12px;padding:10px 12px;font-size:13px;color:var(--nk-ink,#0f172a);background:#fff;margin-bottom:10px');
    inp.type = 'search';
    inp.placeholder = 'Formül ara (ör. tork, momentum)';
    inp.value = state.q;
    inp.oninput = function () { state.q = inp.value; list(); };
    root.appendChild(inp);

    // Çipler alt alta sarılır (yatay kaydırma yok); sadece formülü olan dersler gösterilir
    var have = courses().filter(function (c) { return all().some(function (x) { return x.ders === c; }); });
    if (state.course && state.course !== '__fav' && have.indexOf(state.course) < 0) state.course = '';
    var chips = el('div', 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px');
    function chip(label, val) {
      var on = state.course === val;
      var b = el('button', 'padding:6px 12px;border-radius:9999px;font-size:11px;font-weight:700;border:1px solid ' + (on ? 'var(--t1,#0d9488)' : 'var(--nk-line2,#cbd5e1)') + ';background:' + (on ? 'var(--t1,#0d9488)' : 'var(--nk-surf,#fff)') + ';color:' + (on ? '#fff' : '#475569'), label);
      b.onclick = function () { state.course = val; state.konu = ''; paint(); };
      chips.appendChild(b);
    }
    chip('★ Yıldızlılar', '__fav');
    have.forEach(function (c) { chip(pretty(c), c); });
    chips.id = 'nk-fm-chips';
    root.appendChild(chips);

    // Seçili dersin konu başlıkları (ikinci satır)
    if (state.course && state.course !== '__fav') {
      var ks = [];
      all().forEach(function (x) { if (x.ders === state.course && x.konu && ks.indexOf(x.konu) < 0) ks.push(x.konu); });
      if (state.konu && ks.indexOf(state.konu) < 0) state.konu = '';
      if (ks.length > 1) {
        var wrap = el('div', 'margin:-2px 0 12px');
        var btn = el('button', 'width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;border:1px solid var(--nk-line2,#cbd5e1);border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:var(--nk-ink,#0f172a);background:var(--nk-surf,#fff)');
        btn.appendChild(el('span', 'flex:1', state.konu || 'Tüm konular (' + ks.length + ')'));
        var chev = el('span', 'font-size:11px;color:var(--ta,#0d9488);transition:transform .2s', '▼');
        btn.appendChild(chev);
        var panel = el('div', 'display:none;margin-top:6px;max-height:46vh;overflow-y:auto;border:1px solid var(--nk-line2,#cbd5e1);border-radius:12px;background:var(--nk-surf,#fff);box-shadow:0 6px 18px rgba(15,23,42,.10)');
        var pick = function (label, val) {
          var on = state.konu === val;
          var r = el('button', 'display:flex;width:100%;align-items:center;justify-content:space-between;text-align:left;padding:11px 12px;font-size:13px;font-weight:' + (on ? '800' : '600') + ';border:0;border-bottom:1px solid var(--nk-line,#e2e8f0);background:' + (on ? 'var(--tsoft,rgba(13,148,136,.12))' : 'transparent') + ';color:' + (on ? 'var(--ta,#0f766e)' : 'var(--nk-ink,#0f172a)'));
          r.appendChild(el('span', '', label));
          if (on) r.appendChild(el('span', '', '✓'));
          r.onclick = function () { state.konu = val; paint(); };
          panel.appendChild(r);
        };
        pick('Tüm konular (' + ks.length + ')', '');
        ks.forEach(function (k) { pick(k, k); });
        btn.onclick = function () { var o = panel.style.display === 'none'; panel.style.display = o ? 'block' : 'none'; chev.style.transform = o ? 'rotate(180deg)' : ''; };
        wrap.appendChild(btn); wrap.appendChild(panel);
        root.appendChild(wrap);
      }
    }

    var lst = el('div', '');
    lst.id = 'nk-fm-list';
    root.appendChild(lst);
    list();
  }

  var listTok = 0;
  function list() {
    var lst = document.getElementById('nk-fm-list');
    if (!lst) return;
    lst.innerHTML = '';
    var f = favs(), q = norm(state.q).trim();
    var items = all().filter(function (x) {
      if (state.course === '__fav') { if (!f[x.id]) return false; }
      else if (state.course && x.ders !== state.course) return false;
      if (state.konu && x.konu !== state.konu) return false;
      if (q && norm(x.baslik + ' ' + x.formul + ' ' + x.ders).indexOf(q) < 0) return false;
      return true;
    });
    var order = courses();
    var konuOrd = {}, kn = 0;
    all().forEach(function (x) { var k = x.ders + '|' + x.konu; if (!(k in konuOrd)) konuOrd[k] = ++kn; });
    items.sort(function (a, b) {
      var fa = f[a.id] ? 0 : 1, fb = f[b.id] ? 0 : 1;
      if (!state.course && !q && fa !== fb) return fa - fb;
      var dc = order.indexOf(a.ders) - order.indexOf(b.ders);
      if (dc) return dc;
      return (konuOrd[a.ders + '|' + a.konu] || 0) - (konuOrd[b.ders + '|' + b.konu] || 0);
    });

    // Ders seçilmemiş ve arama yok: yıldızlılar + ders kutuları (ağır liste yerine hızlı özet)
    var overview = !state.course && !q;
    var isFav = state.course === '__fav';
    if (overview) {
      var tiles = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px');
      courses().forEach(function (c) {
        var its = all().filter(function (x) { return x.ders === c; });
        if (!its.length) return;
        var ks = []; its.forEach(function (x) { if (x.konu && ks.indexOf(x.konu) < 0) ks.push(x.konu); });
        var tile = el('button', 'text-align:left;padding:14px;border-radius:18px;border:1px solid var(--nk-line,#e2e8f0);background:var(--nk-surf,#fff);box-shadow:0 1px 2px rgba(15,23,42,.04)');
        tile.appendChild(el('div', 'font-weight:800;font-size:13px;color:var(--nk-ink,#0f172a);line-height:1.25', pretty(c)));
        tile.appendChild(el('div', 'margin-top:6px;font-size:11px;font-weight:700;color:#64748b', its.length + ' formül' + (ks.length ? ' · ' + ks.length + ' konu' : '')));
        tile.onclick = function () { state.course = c; state.konu = ''; paint(); };
        tiles.appendChild(tile);
      });
      lst.appendChild(tiles);
      return;
    }

    if (!items.length) {
      var empty = el('div', 'text-align:center;color:#64748b;padding:48px 16px;font-size:13px;line-height:1.6');
      empty.innerHTML = isFav && !q ? 'Henüz yıldızladığın formül yok.<br>Bir formülün sağ üstündeki <b>★</b> işaretine basınca burada toplanır.' : all().length
        ? 'Bu aramayla eşleşen formül yok.'
        : '<b style="color:var(--nk-ink,#0f172a)">Henüz formül yok.</b>';
      lst.appendChild(empty);
      return;
    }

    var lastCourse = null;
    var token = ++listTok;
    function addCard(x) {
      var starred = !!f[x.id];
      var gkey = (state.course && !isFav ? '' : x.ders + ' · ') + (x.konu || '');
      if (!overview && gkey && gkey !== lastCourse) {
        lastCourse = gkey;
        var gh = el('div', 'margin:14px 2px 6px;font-size:11px;font-weight:800;letter-spacing:.06em;color:#64748b;text-transform:uppercase', state.course && !isFav ? gkey : pretty(x.ders) + (x.konu ? ' · ' + x.konu : ''));
        gh.className = 'nk-fm-gh';
        lst.appendChild(gh);
      }
      var card = el('div', 'background:var(--nk-surf,#fff);border:1px solid var(--nk-line,#e2e8f0);border-radius:18px;padding:14px;margin-bottom:10px;box-shadow:0 1px 2px rgba(15,23,42,.04)');
      var top = el('div', 'display:flex;align-items:flex-start;gap:8px');
      var t = el('div', 'flex:1;font-weight:800;font-size:14px;color:var(--nk-ink,#0f172a);line-height:1.3', x.baslik);
      top.appendChild(t);
      var star = el('button', 'border:0;background:transparent;font-size:20px;line-height:1;color:' + (starred ? '#f59e0b' : '#cbd5e1'), '★');
      star.setAttribute('aria-label', 'Yıldızla');
      star.onclick = function () { setFav(x.id, !starred); list(); };
      top.appendChild(star);
      card.appendChild(top);
      if (starred) card.appendChild(el('div', 'font-size:10px;font-weight:800;color:#64748b;margin-top:2px', pretty(x.ders)));
      var body = el('div', 'margin-top:4px');
      String(x.formul).split('\n').forEach(function (ln) { if (ln.trim()) body.appendChild(renderLine(ln)); });
      card.appendChild(body);
      if (x.sekil && x.sekil.length) {
        var fg = el('div', 'display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:12px;padding:10px;border-radius:14px;background:var(--nk-soft,rgba(100,116,139,.07));color:var(--ta,#0f766e);overflow-x:auto');
        x.sekil.forEach(function (svg) { var w = document.createElement('div'); w.style.cssText = 'max-width:100%;line-height:0'; w.innerHTML = svg; var sv = w.firstChild; if (sv && sv.style) { sv.style.maxWidth = '100%'; sv.style.height = 'auto'; } fg.appendChild(w); });
        card.appendChild(fg);
      }
      if (x.kaynak) card.appendChild(el('div', 'margin-top:8px;font-size:10px;font-weight:600;color:#94a3b8', 'Kaynak: ' + x.kaynak));
      var addB = el('button', 'display:block;width:100%;margin-top:12px;padding:10px;border-radius:12px;border:1px solid var(--t1,#0d9488);background:transparent;color:var(--ta,#0f766e);font-size:12px;font-weight:800', '+ Tekrara ekle');
      addB.onclick = function () { var ps = pieces(x); if (ps.length === 1) addCards(x, ps); else openPick(x); };
      card.appendChild(addB);
      var sendB = el('button', 'display:block;width:100%;margin-top:8px;padding:10px;border-radius:12px;border:0;background:var(--nk-soft,rgba(13,148,136,.12));color:var(--ta,#0f766e);font-size:12px;font-weight:800', 'Arkadaşa / gruba gönder');
      sendB.onclick = function () {
        if (!window.__nkFr || !window.__nkFr.sendFormula) return toast('Sohbet hazır değil', true);
        var ps = pieces(x), pl = { course: x.ders, topic: DERS_TOPIC, note: ps.length === 1 ? ps[0].front : x.baslik + ' formülleri', note_back: ps.length === 1 ? ps[0].back : String(x.formul || ''), img: null, note_back_img: null };
        window.__nkFr.sendFormula(pl);
      };
      card.appendChild(sendB);
      if (x.mine) {
        var row = el('div', 'display:flex;gap:14px;margin-top:10px');
        var ed = el('button', 'border:0;background:transparent;font-size:11px;font-weight:700;color:var(--ta,#0d9488);padding:0', 'Düzenle');
        ed.onclick = function () { openAdd(x); };
        var del = el('button', 'border:0;background:transparent;font-size:11px;font-weight:700;color:#e11d48;padding:0', 'Sil');
        del.onclick = function () { remove(x.id); };
        row.appendChild(ed); row.appendChild(del);
        card.appendChild(row);
      }
      lst.appendChild(card);
      watchFit(card);
    }
    // İlk kartlar hemen, kalanlar parça parça: sekme açılırken takılma olmasın
    var idx = 0;
    (function step() {
      if (token !== listTok) return;
      var n = 0;
      while (idx < items.length && n < 4) { addCard(items[idx++]); n++; }
      flushFit();
      if (idx < items.length) requestAnimationFrame(step);
    })();
  }

  /* ---------- Tekrara ekle: her formül ayrı bir not kartı (ön: soru, arka: formül) ---------- */
  var DERS_TOPIC = 'Formüller';
  function pieces(x) {
    var out = [], lead = '';
    String(x.formul).split('\n').forEach(function (raw) {
      var ln = raw.trim();
      if (!ln) return;
      var m = ln.match(/^([^$:\\=]{2,90}):\s*(.*)$/);
      if (m && !m[2]) { lead = ln; return; }
      if (m) out.push({ label: m[1].trim(), lines: [m[2]] });
      else if (out.length) out[out.length - 1].lines.push(ln);
      else out.push({ label: '', lines: [ln] });
      if (lead) { out[out.length - 1].lines.unshift(lead); lead = ''; }
    });
    return out.map(function (p, i) {
      var q = p.label
        ? p.label.replace(/\s+formül(ü|leri)$/i, '') + ' formülü nedir?\n(' + x.baslik + ')'
        : x.baslik + ' formülü nedir?';
      return { key: x.id + '#' + i, name: p.label || x.baslik, front: q, back: p.lines.join('\n') };
    });
  }
  function added(key) { return (appState.notes || []).some(function (n) { return n.formulaKey === key; }); }
  var busy = {};
  async function addCards(x, ps) {
    var fresh = ps.filter(function (p) { return !added(p.key) && !busy[p.key]; });
    if (!fresh.length) return 0;
    fresh.forEach(function (p) { busy[p.key] = 1; });
    var n = 0;
    try {
      var course = x.ders, tkey = course + '::' + DERS_TOPIC;
      if (!appState.categories[course]) appState.categories[course] = [];
      if (appState.categories[course].indexOf(DERS_TOPIC) < 0) appState.categories[course].push(DERS_TOPIC);
      [['selectedCourses', course], ['selectedTopics', tkey]].forEach(function (a) {
        if (!Array.isArray(appState[a[0]])) appState[a[0]] = [];
        if (appState[a[0]].indexOf(a[1]) < 0) appState[a[0]].push(a[1]);
      });
      var next = getNowTR(); next.setDate(next.getDate() + (appState.noteIntervals[0] || 1));
      for (var i = 0; i < fresh.length; i++) {
        var id = Date.now() + i;
        var note = {
          id: id, course: course, topic: DERS_TOPIC, img: null, note: fresh[i].front, note_back: fresh[i].back, note_back_img: null,
          stage: 0, nextReview: formatDate(next), lastReviewedDate: '', createdDate: formatDate(getNowTR()), sortOrder: id, formulaKey: fresh[i].key
        };
        await saveNote(note);
        appState.notes.push(note);
        n++;
      }
      try { recordActivityToday(); } catch (e) {}
      await persist();
    } catch (e) { console.warn(e); toast('Eklenemedi, tekrar dene', true); }
    fresh.forEach(function (p) { delete busy[p.key]; });
    if (n) toast(n === 1 ? 'Tekrara eklendi' : n + ' formül tekrara eklendi');
    return n;
  }
  function openPick(x) {
    var ov = el('div', 'position:fixed;inset:0;z-index:2147483200;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center');
    var box = el('div', 'width:100%;max-width:480px;max-height:80vh;overflow-y:auto;background:var(--nk-surf,#fff);border-radius:22px 22px 0 0;padding:18px 18px 28px');
    ov.appendChild(box);
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    function draw() {
      box.innerHTML = '';
      box.appendChild(el('div', 'font-weight:800;font-size:16px;color:var(--nk-ink,#0f172a)', 'Hangisini ezberleyeceksin?'));
      box.appendChild(el('div', 'font-size:11px;font-weight:600;color:#64748b;margin:4px 0 12px', 'Önde adı sorulur, arkada formül çıkar.'));
      var ps = pieces(x);
      ps.forEach(function (p) {
        var has = added(p.key);
        var row = el('div', 'display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--nk-line,#e2e8f0)');
        var mid = el('div', 'flex:1;min-width:0');
        mid.appendChild(el('div', 'font-weight:800;font-size:13px;color:var(--nk-ink,#0f172a)', p.name));
        p.back.split('\n').forEach(function (ln) { mid.appendChild(renderLine(ln)); });
        row.appendChild(mid);
        var b = el('button', 'flex:none;padding:8px 12px;border-radius:10px;border:0;font-size:12px;font-weight:800;background:' + (has ? 'var(--nk-soft,#f1f5f9)' : 'var(--t1,#0d9488)') + ';color:' + (has ? '#64748b' : '#fff'), has ? '✓ Eklendi' : 'Ekle');
        b.disabled = has;
        b.onclick = async function () { b.disabled = true; await addCards(x, [p]); draw(); };
        row.appendChild(b);
        box.appendChild(row);
        watchFit(row);
      });
      var close = el('button', 'width:100%;margin-top:12px;padding:13px;border-radius:12px;border:0;background:var(--nk-soft,#f1f5f9);color:var(--nk-mute,#475569);font-weight:700;font-size:13px', 'Kapat');
      close.onclick = function () { ov.remove(); };
      box.appendChild(close);
      flushFit();
    }
    loadKatex();
    document.body.appendChild(ov);
    draw();
  }

  /* ---------- Kaydetme ---------- */
  async function persist() { try { await saveSettings(); } catch (e) { console.warn(e); } }

  async function remove(id) {
    var l = userList();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) { l[i] = { id: id, deleted: true }; }
    await persist();
    toast('Formül silindi');
    list();
  }

  /* ---------- Ekleme / düzenleme formu ---------- */
  function openAdd(item, pre) {
    var d = item || pre || {};
    var ov = el('div', 'position:fixed;inset:0;z-index:2147483200;background:var(--nk-surf,#fff);overflow-y:auto;font-family:inherit');
    var box = el('div', 'max-width:480px;margin:0 auto;padding:18px 18px 40px');
    var hd = el('div', 'display:flex;align-items:center;gap:10px;margin-bottom:8px');
    var bk = el('button', 'width:38px;height:38px;border-radius:12px;border:0;background:var(--nk-soft,#f1f5f9);color:var(--nk-ink,#334155);font-size:18px;font-weight:700', '←');
    bk.onclick = function () { ov.remove(); };
    hd.appendChild(bk);
    hd.appendChild(el('div', 'font-weight:800;font-size:17px;color:var(--nk-ink,#0f172a)', item ? 'Formülü düzenle' : 'Yeni formül'));
    box.appendChild(hd);

    function lab(t) { box.appendChild(el('div', 'font-size:11px;font-weight:700;color:#64748b;margin:14px 0 6px', t)); }
    lab('Ders');
    var cs = Object.keys((appState && appState.categories) || {});
    if (d.ders && cs.indexOf(d.ders) < 0) cs.push(d.ders);
    if (!cs.length) cs = ['GENEL'];
    var chosen = d.ders || state.course || cs[0];
    var wrap = el('div', 'display:flex;flex-wrap:wrap;gap:6px');
    function drawChips() {
      wrap.innerHTML = '';
      cs.forEach(function (c) {
        var on = c === chosen;
        var b = el('button', 'padding:7px 12px;border-radius:9999px;font-size:11px;font-weight:700;border:1px solid ' + (on ? 'var(--t1,#0d9488)' : 'var(--nk-line2,#cbd5e1)') + ';background:' + (on ? 'var(--t1,#0d9488)' : 'var(--nk-surf,#fff)') + ';color:' + (on ? '#fff' : '#475569'), pretty(c));
        b.onclick = function () { chosen = c; drawChips(); };
        wrap.appendChild(b);
      });
    }
    drawChips();
    box.appendChild(wrap);
    lab('Başlık');
    var tin = el('input', 'width:100%;border:1px solid var(--nk-line2,#cbd5e1);border-radius:12px;padding:11px;font-size:14px;color:var(--nk-ink,#0f172a);background:#fff');
    tin.value = d.baslik || ''; tin.placeholder = 'ör. Tork'; tin.maxLength = 80;
    box.appendChild(tin);
    lab('Formül');
    var fin = el('textarea', 'width:100%;height:140px;border:1px solid var(--nk-line2,#cbd5e1);border-radius:12px;padding:11px;font-size:15px;color:var(--nk-ink,#0f172a);background:#fff');
    fin.value = d.formul || ''; fin.placeholder = 'Her formülü ayrı satıra yaz. Örn: F = m \\cdot a'; fin.maxLength = 1500;
    var snips = [['a/b', '\\frac{a}{b}'], ['xⁿ', '^{n}'], ['xₙ', '_{n}'], ['√', '\\sqrt{x}'], ['·', ' \\cdot '], ['±', ' \\pm '], ['π', '\\pi '], ['Δ', '\\Delta '], ['ω', '\\omega '], ['θ', '\\theta '], ['λ', '\\lambda '], ['τ', '\\tau '], ['α', '\\alpha '], ['Σ', '\\sum ']];
    var bar = el('div', 'display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px');
    snips.forEach(function (sn) {
      var b = el('button', 'padding:6px 10px;border-radius:9px;border:1px solid var(--nk-line2,#cbd5e1);background:var(--nk-soft,#f8fafc);color:#334155;font-size:13px;font-weight:700', sn[0]);
      b.type = 'button';
      b.onmousedown = function (e) { e.preventDefault(); };
      b.onclick = function () {
        var st = fin.selectionStart == null ? fin.value.length : fin.selectionStart, en = fin.selectionEnd == null ? st : fin.selectionEnd;
        fin.value = fin.value.slice(0, st) + sn[1] + fin.value.slice(en);
        var pos = st + sn[1].length; fin.focus(); try { fin.setSelectionRange(pos, pos); } catch (e) {}
        prev();
      };
      bar.appendChild(b);
    });
    box.appendChild(bar);
    box.appendChild(fin);
    var pv = el('div', 'margin-top:10px;padding:10px 12px;border:1px dashed #cbd5e1;border-radius:12px;background:var(--nk-soft,#f8fafc);min-height:40px');
    function prev() {
      pv.innerHTML = '';
      var any = false;
      fin.value.split('\n').forEach(function (ln) { if (ln.trim()) { any = true; pv.appendChild(renderLine(ln)); } });
      if (!any) pv.appendChild(el('div', 'font-size:12px;color:#94a3b8', 'Önizleme burada görünür'));
    }
    fin.oninput = prev;
    box.appendChild(el('div', 'font-size:11px;font-weight:700;color:#64748b;margin:12px 0 4px', 'Önizleme'));
    box.appendChild(pv);
    loadKatex();
    prev();
    if (kx.st === 1) { var t = setInterval(function () { if (kx.st !== 1 || !document.body.contains(pv)) { clearInterval(t); prev(); } }, 200); }

    var row = el('div', 'display:flex;gap:8px;margin-top:18px');
    var cancel = el('button', 'flex:1;padding:13px;border-radius:12px;border:0;background:var(--nk-soft,#f1f5f9);color:var(--nk-mute,#475569);font-weight:700;font-size:13px', 'Vazgeç');
    cancel.onclick = function () { ov.remove(); };
    var ok = el('button', 'flex:1;padding:13px;border-radius:12px;border:0;background:linear-gradient(135deg,var(--t1,#0d9488),var(--t2,#0d9488));color:#fff;font-weight:800;font-size:13px', 'Kaydet');
    ok.onclick = async function () {
      var b = tin.value.trim(), f = fin.value.trim();
      if (!b || !f) { toast('Başlık ve formülü yaz!', true); return; }
      var l = userList();
      if (item) {
        l.forEach(function (x) { if (x.id === item.id) { x.ders = chosen; x.baslik = b; x.formul = f; } });
      } else {
        l.push({ id: 'u' + Date.now(), ders: chosen, baslik: b, formul: f });
      }
      ov.remove();
      await persist();
      toast('Formül kaydedildi');
      if (host() && host().offsetParent !== null) paint(); else open();
    };
    row.appendChild(cancel); row.appendChild(ok);
    box.appendChild(row);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function start() { /* giriş düğmesi üst çubukta (index.html) */ }

  window.__nkFormul = {
    open: open,
    openAdd: openAdd,
    render: render,
    // Gemini'den gelen kayıt: ders listede varsa seçilir
    addFromParsed: function () { toast('Formül ekleme kapalı: formüller hazır geliyor', true); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
