import { AudiencePage } from "@/components/AudiencePage";

export const metadata = { title: "Böyüklər üçün Fokus qiymətləndirməsi — Fokus" };

export default function Page() {
  return (
    <AudiencePage
      emoji="🧑"
      title="Böyüklər üçün Fokus Qiymətləndirməsi"
      lead="Fokus, yetkinlərdə diqqət, zamanlama bacarığı, dürtüsellik və konsentrasiya performansları barədə yüksək həssaslıqla məlumat verir."
      intro="Diqqət çatışmazlığı ilə əlaqəli olan davranış xüsusiyyətləri də boyumuzun uzun-qısa olması kimi genetik keçidlə müəyyənləşə bilər. Fokus digər qiymətləndirmələrdən fərqli olaraq görmə, səsli və kombinə çaşdırıcılar ehtiva edir.*"
      symptomsTitle="Aşağıdakı şikayətlər sizə tanışdırsa"
      symptoms={[
        "Unutqanlıq, dalğınlıq.",
        "Konsentrasiya edə bilməmə.",
        "İşə başlamaqda və ya bitirməkdə çətinlik.",
        "Narahatlıq, tələskənlik.",
        "Tez-tez iş dəyişmə.",
        "Gözləyə bilməmə, tez sıxılma.",
        "Tez-tez və tez hirslənmə, hirsə nəzarət edə bilməmə.",
        "Asılılıq yaradan davranışlara meyl (siqaret, alkoqol, mərc, internet, oyun, sosial media…).",
        "Həvəslə başlayıb sonunu gətirə bilməmə.",
        "Uşaqlıqda: dərslərdə uğursuzluq, tez-tez yaralanma, ev tapşırıqlarını son ana saxlama, yaşıdlarla çətinlik.",
      ]}
      how="Fokus yetkinlər üçün 13–65 yaş versiyası ilə həm stimul müddətlərini, həm də çaşdırıcı sayını artırır; 8 mərhələdə hər dəfə 59 stimul göstərilir və test müddəti təxminən 18 dəqiqədir. Nəticə yaş və cinsə uyğun norma ilə müqayisə olunur və dərhal hesabat kimi təqdim edilir."
      duration="təxminən 18 dəqiqə"
    />
  );
}
