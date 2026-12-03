import { AudiencePage } from "@/components/AudiencePage";

export const metadata = { title: "Uşaqlar üçün Fokus qiymətləndirməsi — Fokus" };

export default function Page() {
  return (
    <AudiencePage
      emoji="🧒"
      title="Uşaqlar üçün Fokus Qiymətləndirməsi"
      lead="Digər qiymətləndirmələrdən fərqli olaraq görmə, səsli və kombinə çaşdırıcılar ehtiva edir.*"
      intro="Diqqət çatışmazlığı uşağınızın məktəb və imtahan uğurunu, yaşıdları ilə münasibətlərini və gələcək bütün həyatını mənfi təsirləndirir. Fokus Qiymətləndirməsini keçirmək uşağınızın diqqətinin nələrdən təsirləndiyini anlamağınıza və buna uyğun çalışma proqramı və tövsiyələr hazırlanmasına imkan verir."
      symptomsTitle="Uşağınızda aşağıdakı problemləri müşahidə edirsinizsə"
      symptoms={[
        "Çalışmasına baxmayaraq dərslərdə uğursuzluq.",
        "Hərəkətlilik, tez-tez yaralanma, tez-tez qəza.",
        "Ev tapşırıqlarını həmişə son ana saxlama, proqramlara uyğunlaşa bilməmə.",
        "Ata-anaya qəflətən və lazım olduğundan artıq reaksiya vermə, hirs.",
        "Yaşıdları ilə münasibətlərdə çətinlik və məktəbə uyğunlaşma problemləri.",
        "İmtahanları vaxtında çatdıra bilməmə.",
        "Asılılıq yaradan davranışlara meyl (internet, oyun, sosial media və s.).",
      ]}
      how="Fokus Qiymətləndirməsi diqqət, zamanlama bacarığı, dürtüsellik və hiperaktivlik performansları barədə yüksək həssaslıqla məlumat verir. Digər qiymətləndirmələrdən fərqli olaraq görmə, səsli və kombinə çaşdırıcılar ehtiva edir. Kompüter oyununa bənzəyən dizaynı ilə diqqət, zamanlama, hiperaktivlik və dürtüsellik xüsusiyyətlərini real həyat şəraitində olduğu kimi müxtəlif stimullar və çaşdırıcılar altında ölçür."
      duration="təxminən 15 dəqiqə"
    />
  );
}
