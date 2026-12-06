// Peta role per siswa (hardcode, ikut nama yang sama dengan halaman struktur).
// Data ini bukan dari DB karena struktur kelas juga hardcoded di StrukturClient.
import { Code, Crown, FileText, UserCheck, type LucideIcon } from "lucide-react";

export interface StudentRole {
  label: string;
  icon: LucideIcon;
}

export const studentRoles: Record<string, StudentRole> = {
  "Fitra Pradipta": { label: "Dev", icon: Code },
  "Muhammad Azka Nazhir Ramadhan": { label: "Ketua Kelas", icon: Crown },
  "Siti Hazhira Putri": { label: "Wakil Ketua", icon: UserCheck },
  "Raysha Putri Kirana": { label: "Sekretaris", icon: FileText },
  "Muhamad Frasya Raffadila": { label: "Sekretaris", icon: FileText },
};
