import { CVData } from '../types/cv';

export const DEFAULT_CV_DATA: CVData = {
  fullName: 'Apriyadi Dwi Hamdani',
  initials: 'ADH',
  headline: {
    id: 'General Affairs & HRGA Officer | Operasional Cabang & Manajemen Fasilitas',
    en: 'General Affairs & HRGA Officer | Branch Operations & Facility Management',
  },
  availability: {
    id: 'Sidoarjo & Surabaya, Jawa Timur',
    en: 'Sidoarjo & Surabaya, East Java',
  },
  location: 'Sidoarjo, East Java, Indonesia',
  email: 'apriyadi.hmdn@gmail.com',
  phone: '+62 819-4492-1460',
  linkedinUrl: 'https://www.linkedin.com/in/apriyadi/',
  githubUrl: '',
  websiteUrl: 'https://apriyadi.hamdani.workers.dev',
  portraitUrl: '/assets/apriyadi-portrait.jpg',
  summary: {
    id: 'Di balik setiap kantor yang berjalan mulus terdapat profesional General Affairs yang memastikan seluruh kebutuhan operasional dan tim terpenuhi secara efektif. Dengan latar belakang kuat di bidang General Affairs, saya berfokus mengelola operasional harian yang kerap bekerja di balik layar namun menentukan keberhasilan organisasi—mulai dari pemeliharaan fasilitas, manajemen aset, koordinasi vendor, hingga kepatuhan tempat kerja dan dukungan operasional. Bagi saya, GA lebih dari sekadar logistik; melainkan membangun sistem yang tertata, andal, dan berpusat pada manusia agar tim dapat bekerja, berkolaborasi, dan berkembang tanpa hambatan. Di samping pengalaman di fungsi HR seperti rekrutmen dan onboarding, kekuatan utama saya terletak pada menjaga mesin operasional tetap berjalan efisien, tenang, dan tepat sasaran.',
    en: 'Behind every smooth-running office is a GA professional who ensures everything and everyone has what they need to function effectively. With a strong background in General Affairs, I specialize in managing the day-to-day operations that often go unseen but are critical to organizational success. From facility maintenance, asset management, vendor coordination, to ensuring workplace compliance and operational support — I take pride in creating systems that are organized, reliable, and people-centered. I believe GA is more than just logistics; it is about creating a work environment where people can focus, collaborate, and thrive. Whether coordinating permits, handling office needs, or streamlining routines, I aim to support teams by removing friction from their everyday workflows. While I also have experience in HR functions like recruitment and onboarding, my strength lies in keeping the engine of operations running efficiently, quietly, and effectively.',
  },
  metrics: [
    {
      value: { id: '7+ Thn', en: '7+ Years' },
      label: {
        id: 'Rekam Jejak General Affairs, HRGA & Keuangan (2019–Sekarang)',
        en: 'General Affairs, HRGA & Operations Track Record (2019–Present)',
      },
    },
    {
      value: { id: '4 Cabang', en: '4 Branches' },
      label: {
        id: 'Operasional Multi-Cabang Indomobil Group (Sidoarjo & Surabaya)',
        en: 'Multi-Branch Indomobil Group Coverage (Sidoarjo & Surabaya)',
      },
    },
    {
      value: { id: '2 Wilayah', en: '2 Regions' },
      label: {
        id: 'Pengalaman Site Jawa Timur & Kalimantan Timur / Barat',
        en: 'Regional Site Operations Across East Java & Kalimantan',
      },
    },
    {
      value: { id: '4 Sertifikasi', en: '4 Certifications' },
      label: {
        id: 'Kredensial Profesional HR, Rekrutmen & Administrasi (2025)',
        en: 'Professional HR, Recruitment & Admin Credentials (2025)',
      },
    },
  ],
  experiences: [
    {
      id: 'exp-1',
      track: 'both',
      role: {
        id: 'HRGA Officer — Multi-Cabang (Sidoarjo & Surabaya)',
        en: 'HRGA Officer — Multi-Branch (Sidoarjo & Surabaya)',
      },
      company:
        'Indomobil Group — AION Sidoarjo | AION–Nissan Jemursari | Jeep, Citroën & Leapmotor A.Yani | Maxus Basuki Rahmat, Surabaya',
      employmentType: {
        id: 'Penuh Waktu',
        en: 'Full-Time',
      },
      location: 'Sidoarjo & Surabaya, East Java',
      period: 'Jan 2026 – Present',
      highlights: {
        id: [
          'Ekspansi Cakupan Multi-Cabang (Okt 2026 – Sekarang): Dipercaya mengawasi operasional HRGA dan fasilitas di 3 cabang dealer tambahan di Surabaya (AION–Nissan Jemursari, Jeep, Citroën & Leapmotor A.Yani, dan Maxus Basuki Rahmat, Surabaya) sambil tetap memegang pengelolaan penuh AION Sidoarjo.',
          'Berperan kunci dalam pendirian dan persiapan cabang dealer baru AION Sidoarjo (sejak Jan 2026) mulai dari tahap persiapan awal hingga kesiapan operasional penuh.',
          'Mengelola dan mengoordinasikan perizinan usaha awal serta administrasi regulasi lintas cabang, termasuk pendaftaran NIB (Nomor Induk Berusaha) dan izin pendukung bersama departemen internal maupun instansi pemerintah.',
          'Mengawasi operasional General Affairs multi-lokasi, infrastruktur fasilitas, pengadaan peralatan, koordinasi vendor, serta pemeliharaan berkelanjutan di keempat cabang.',
          'Menyusun proposal proyek, pertimbangan biaya, dan dokumen pendukung untuk perbaikan infrastruktur sekaligus memantau eksekusi agar selesai tepat waktu, aman, dan patuh regulasi.',
        ],
        en: [
          'Multi-Branch Scope Expansion (Oct 2026 – Present): Entrusted to oversee HRGA and facility operations across 3 additional dealer branches in Surabaya (AION–Nissan Jemursari, Jeep, Citroën & Leapmotor A.Yani, and Maxus Basuki Rahmat, Surabaya) while continuing full management of AION Sidoarjo.',
          'Played a key role in establishing and preparing the new AION Sidoarjo dealer branch (since Jan 2026) from initial preparation through full operational readiness.',
          'Manage and coordinate initial business licensing and regulatory administration across branches, including NIB (Business Identification Number) registration and supporting permits with internal departments and government institutions.',
          'Oversee multi-site General Affairs operations, facility infrastructure, equipment procurement, vendor coordination, and ongoing maintenance across all four branches.',
          'Prepare project proposals, cost considerations, and supporting documentation for infrastructure improvements while monitoring execution to ensure timely, safe, and compliant completion.',
        ],
      },
    },
    {
      id: 'exp-2',
      track: 'both',
      role: {
        id: 'HRGA Officer — KIA Wiyung',
        en: 'HRGA Officer — KIA Wiyung',
      },
      company: 'Indomobil Group',
      employmentType: {
        id: 'Penuh Waktu',
        en: 'Full-Time',
      },
      location: 'Surabaya, East Java',
      period: 'Aug 2025 – Dec 2025',
      highlights: {
        id: [
          'Mendukung alur kerja General Affairs dan operasional harian di cabang KIA Wiyung guna memastikan fasilitas dealer dan infrastruktur pendukung terawat dengan baik.',
          'Berdinas koordinasi dengan vendor serta kontraktor eksternal untuk perbaikan fasilitas, pemeliharaan rutin, dan permintaan operasional cabang.',
          'Memantau aset cabang, inventaris, dan perlengkapan operasional sekaligus mendukung proses pembelian serta pengadaan.',
        ],
        en: [
          'Supported daily General Affairs and operational workflows at the KIA Wiyung branch to ensure dealer facilities and supporting infrastructure were properly maintained.',
          'Coordinated with external vendors and contractors for facility repairs, routine maintenance, and operational requests.',
          'Monitored branch assets, inventory, and operational equipment while supporting purchasing and procurement processes.',
        ],
      },
    },
    {
      id: 'exp-3',
      track: 'hr',
      role: {
        id: 'HR Representative (Penugasan di PT Surya Inti Aneka Pangan)',
        en: 'HR Representative (Assigned to PT Surya Inti Aneka Pangan)',
      },
      company: 'PT Sahabat Optimis Bersama',
      employmentType: {
        id: 'Penuh Waktu',
        en: 'Full-Time',
      },
      location: 'East Java',
      period: 'May 2025 – Jun 2025',
      highlights: {
        id: [
          'Menjalankan rekrutmen end-to-end, pelatihan dan pengembangan tenaga kerja, penjadwalan kerja, serta administrasi absensi dan pengupahan.',
          'Memantau aktivitas di lokasi klien, mendukung hubungan industrial dan penanganan keluhan karyawan, serta menyusun laporan operasional harian, mingguan, dan bulanan.',
        ],
        en: [
          'Executed end-to-end recruitment, worker training and development, work scheduling, and attendance and wage administration.',
          'Monitored client-site activities, supported employee relations and grievance handling, and compiled daily, weekly, and monthly operational reports.',
        ],
      },
    },
    {
      id: 'exp-4',
      track: 'ga',
      role: {
        id: 'Finance Assistant (Jul 2019 – Jul 2020) | General Affairs (Jul 2020 – Dec 2024)',
        en: 'Finance Assistant (Jul 2019 – Jul 2020) | General Affairs (Jul 2020 – Dec 2024)',
      },
      company: 'PT Wahyu Putra Mandiri Perkasa',
      employmentType: {
        id: 'Penuh Waktu',
        en: 'Full-Time',
      },
      location: 'Balikpapan, East Kalimantan & West Kalimantan',
      period: 'Jul 2019 – Dec 2024',
      highlights: {
        id: [
          'Mengarahkan pemeliharaan fasilitas kantor, kebersihan, keamanan, serta dukungan operasional multi-site di wilayah Kalimantan Timur dan Kalimantan Barat.',
          'Mengelola pengadaan barang operasional, seragam, APD (PPE), dan perlengkapan keselamatan kerja dengan negosiasi langsung ke vendor untuk harga dan kualitas optimal.',
          'Memelihara catatan aset dan inventaris menyeluruh mencakup perangkat keras TI, furnitur kantor, dan kendaraan operasional.',
          'Mengadministrasikan korespondensi perusahaan, pengarsipan dokumen, perpanjangan pajak kendaraan, uji berkala kendaraan (keur), serta logistik transportasi karyawan.',
          'Mengumpulkan timesheet multi-lokasi untuk perhitungan jam kerja dan lembur karyawan, berlandaskan pengalaman awal sebagai Finance Assistant.',
        ],
        en: [
          'Directed office facility maintenance, cleanliness, security, and multi-site operational support across Kalimantan operations.',
          'Managed procurement of operational goods, uniforms, PPE, and safety equipment, negotiating directly with vendors for optimal pricing and service quality.',
          'Maintained comprehensive asset and inventory records covering IT hardware, office furniture, and operational vehicles.',
          'Administered corporate correspondence, document filing, vehicle tax renewals, periodic vehicle inspections (keur), and employee transportation logistics.',
          'Collected multi-site timesheets to calculate employee working hours and overtime, building on foundational experience as Finance Assistant.',
        ],
      },
    },
    {
      id: 'exp-5',
      track: 'both',
      role: {
        id: 'Freelance HR-GA (Berbasis Proyek)',
        en: 'Freelance HR-GA (Project-Based)',
      },
      company: 'PT Variza Mitra Abadi',
      employmentType: {
        id: 'Paruh Waktu / Proyek — bersamaan dengan pekerjaan utama',
        en: 'Part-Time / Project-Based — concurrent with primary role',
      },
      location: 'Indonesia',
      period: 'Sep 2020 – Dec 2024',
      highlights: {
        id: [
          'Memberikan dukungan HR-GA berbasis proyek secara paruh waktu, bersamaan dengan peran utama penuh waktu di PT Wahyu Putra Mandiri Perkasa.',
          'Mengelola rekrutmen end-to-end serta menyiapkan kebutuhan penempatan karyawan, termasuk alokasi APD (PPE) dan transportasi lokasi.',
          'Memelihara berkas kepegawaian, kontrak kerja, dan laporan keuangan operasional HR/GA sekaligus mengoordinasikan vendor kebersihan, keamanan, dan transportasi.',
        ],
        en: [
          'Provided part-time, project-based HR-GA support concurrently with the primary full-time role at PT Wahyu Putra Mandiri Perkasa.',
          'Managed end-to-end recruitment and prepared employee deployment requirements, including PPE allocation and site transportation.',
          'Maintained personnel files, employment contracts, and HR/GA operational finance reports while coordinating cleaning, security, and transport vendors.',
        ],
      },
    },
  ],
  projects: [
    {
      id: 'mandate-1',
      title: 'Indomobil Multi-Branch HRGA & Facility Oversight',
      category: {
        id: 'Operasional Multi-Cabang',
        en: 'Multi-Branch Operations',
      },
      year: '2026',
      role: {
        id: 'HRGA Officer — Multi-Branch',
        en: 'HRGA Officer — Multi-Branch',
      },
      summary: {
        id: 'Pengelolaan terpadu kesiapan cabang dealer otomotif di empat titik strategis Jawa Timur: AION Sidoarjo, AION–Nissan Jemursari, Jeep/Citroën/Leapmotor A.Yani, dan Maxus Basuki Rahmat, Surabaya.',
        en: 'Unified HRGA and facility governance across four automotive dealership sites in East Java: AION Sidoarjo, AION–Nissan Jemursari, Jeep/Citroën/Leapmotor A.Yani, and Maxus Basuki Rahmat, Surabaya.',
      },
      impact: {
        id: 'Menjaga kesiapan fasilitas, perizinan NIB lintas cabang, dan koordinasi vendor tetap selaras di 4 dealer sekaligus.',
        en: 'Sustained facility readiness, NIB regulatory alignment, and vendor execution simultaneously across 4 dealer branches.',
      },
      stack: [
        'AION Sidoarjo',
        'AION–Nissan Jemursari',
        'Jeep · Citroën · Leapmotor A.Yani',
        'Maxus Basuki Rahmat, Surabaya',
      ],
    },
    {
      id: 'mandate-2',
      title: 'AION Sidoarjo New Branch Setup & NIB Readiness',
      category: {
        id: 'Pendirian Cabang & Regulasi',
        en: 'Branch Setup & Regulatory',
      },
      year: '2026',
      role: {
        id: 'Lead Branch Readiness',
        en: 'Lead Branch Readiness',
      },
      summary: {
        id: 'Menyiapkan pendirian dealer baru AION Sidoarjo dari fase persiapan awal hingga kesiapan operasional penuh, termasuk pendaftaran NIB, izin pendukung, dan penyusunan proposal perbaikan infrastruktur.',
        en: 'Prepared the new AION Sidoarjo dealership from initial setup to full operational readiness, covering NIB registration, supporting permits, and infrastructure cost proposals.',
      },
      impact: {
        id: 'Memastikan transisi pembukaan cabang baru berjalan tertib, aman, dan patuh terhadap regulasi instansi terkait.',
        en: 'Ensured a compliant, safe, and smooth transition from pre-opening preparation to full branch launch.',
      },
      stack: [
        'NIB Licensing',
        'Cost Proposals',
        'Infrastructure Setup',
        'Government Liaison',
      ],
    },
    {
      id: 'mandate-3',
      title: 'Kalimantan Multi-Site GA, Fleet & PPE Governance',
      category: {
        id: 'Manajemen Aset & K3',
        en: 'Asset, Fleet & Safety',
      },
      year: '2019–2024',
      role: {
        id: 'General Affairs & Finance Assistant',
        en: 'General Affairs & Finance Assistant',
      },
      summary: {
        id: 'Pengelolaan fasilitas kantor, pengadaan APD/seragam, pencatatan aset TI & kendaraan, perpanjangan pajak/uji keur armada, serta rekapitulasi timesheet lembur lintas lokasi Kalimantan Timur & Barat.',
        en: 'Multi-site facility upkeep, PPE and uniform procurement, IT and fleet asset control, vehicle tax and keur renewals, plus multi-site overtime timesheet calculation across East and West Kalimantan.',
      },
      impact: {
        id: 'Mendukung kelancaran operasi site selama 5+ tahun dengan kontrol inventaris, kepatuhan armada, dan efisiensi negosiasi vendor.',
        en: 'Sustained 5+ years of uninterrupted regional site operations with disciplined inventory control, fleet compliance, and cost-efficient vendor contracts.',
      },
      stack: [
        'Asset & Inventory',
        'Vehicle Tax & Keur',
        'PPE Procurement',
        'Timesheet & Overtime',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'Universitas Brawijaya — Faculty of Administrative Sciences',
      degree: {
        id: 'Sarjana Administrasi Perpajakan (S.Pn.)',
        en: 'Bachelor of Taxation (Tax Administration)',
      },
      field: {
        id: 'Ilmu Administrasi — Perpajakan',
        en: 'Administrative Sciences — Taxation',
      },
      period: '2010 – 2017',
      location: 'Malang, East Java',
      notes: {
        id: 'IPK 2,99 / 4,00 · Predikat Memuaskan (147 SKS). Fondasi kuat dalam administrasi keuangan, perpajakan badan, serta tata kelola kepatuhan regulasi.',
        en: 'GPA 2.99 / 4.00 (147 credits). Strong foundation in fiscal administration, corporate taxation, and regulatory compliance governance.',
      },
    },
  ],
  skills: [
    {
      id: 'skill-1',
      category: {
        id: 'General Affairs & Operasional',
        en: 'General Affairs & Operations',
      },
      items: [
        'Facility & Infrastructure Management',
        'Branch Operational Readiness',
        'Asset & Inventory Control',
        'Vehicle Tax & Inspection (Keur)',
        'Workplace Safety & PPE Compliance',
      ],
    },
    {
      id: 'skill-2',
      category: {
        id: 'Pengadaan & Regulasi',
        en: 'Procurement & Regulatory',
      },
      items: [
        'Vendor Selection & Negotiation',
        'Purchasing & Cost Proposal Preparation',
        'Business Licensing & Regulatory Administration (NIB)',
        'Project Execution Monitoring',
      ],
    },
    {
      id: 'skill-3',
      category: {
        id: 'Human Capital & Administrasi',
        en: 'Human Capital & Admin',
      },
      items: [
        'End-to-End Recruitment & Onboarding',
        'HR Administration & Employment Contracts',
        'Timesheet & Overtime Calculation',
        'Employee Relations & Public Affairs',
      ],
    },
    {
      id: 'skill-4',
      category: {
        id: 'Perangkat & Pelaporan',
        en: 'Tools & Reporting',
      },
      items: [
        'Microsoft Office Suite',
        'Google Workspace',
        'Operational & Financial Reporting',
      ],
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      title: 'Basic Human Resources',
      issuer: 'Kelas.com',
      year: '31 Jan 2025',
      credentialId: 'CERT-AAE3FDC2',
      instructor: 'Yuliana Dewi, S. Psi.',
      imageUrl: '/assets/cert-basic-hr.png',
      pdfUrl:
        '/assets/aistudio/Apriyadi_Dwi_Hamdani_s-Basic_Human_Resources-Completion-Certificate_2a765944.pdf',
      competencies: {
        id: 'Pengenalan profesi HR, HR Management Framework, penyusunan Standard Operating Procedure (SOP), dokumentasi HR, strategi rekrutmen, alur HR end-to-end, dan Training Need Analysis (TNA).',
        en: 'Introduction to HR profession, HR Management Framework, SOP preparation, HR documentation types, recruitment strategy, end-to-end HR flow, and Training Need Analysis (TNA).',
      },
    },
    {
      id: 'cert-2',
      title: 'Human Resources Intermediate Level',
      issuer: 'Kelas.com',
      year: '31 Jan 2025',
      credentialId: 'CERT-D1568BCF',
      instructor: 'Yuliana Dewi, S. Psi.',
      imageUrl: '/assets/cert-intermediate-hr.png',
      pdfUrl:
        '/assets/aistudio/Apriyadi_Dwi_Hamdani_s-Human_Resources_Intermediate_Level-Completion-Certificate_4c8bdfa9.pdf',
      competencies: {
        id: 'Performance Management, Performance Planning, People Management, pelaksanaan Job Evaluation, Human Resources Analytics, Reward Management, Talent Management, dan Monitoring Employee.',
        en: 'Performance Management, Performance Planning, People Management, Job Evaluation execution, Human Resources Analytics, Reward Management, Talent Management, and Employee Monitoring.',
      },
    },
    {
      id: 'cert-3',
      title: 'Admin HR : Pengelola Administrasi Karyawan',
      issuer: 'Kelas.com',
      year: '31 Jan 2025',
      credentialId: 'CERT-D5396352',
      instructor: 'Puji Astuti, S.Psi',
      imageUrl: '/assets/cert-admin-hr.png',
      pdfUrl:
        '/assets/aistudio/Apriyadi_Dwi_Hamdani_s-Admin_HR_-_Pengelola_Administrasi_Karyawan-Completion-Certificate_e049aba4.pdf',
      competencies: {
        id: 'Pengetahuan Admin HR, divisi dan tanggung jawab HR, alur hiring karyawan, pembuatan database karyawan, perhitungan remunerasi setiap level jabatan, evaluasi kinerja, kontrak kerja, pembuatan surat, dan laporan bulanan.',
        en: 'HR administration fundamentals, HR divisions and responsibilities, employee hiring workflow, employee database creation, multi-level remuneration calculation, performance evaluation, employment contracts, HR correspondence, and monthly reporting.',
      },
    },
    {
      id: 'cert-4',
      title: 'Recruitment: How To Build Recruitment Procedures Step by Step',
      issuer: 'Kelas.com',
      year: '31 Jan 2025',
      credentialId: 'CERT-7D26C14B',
      instructor: 'Aris Gunawan',
      imageUrl: '/assets/cert-recruitment.png',
      pdfUrl:
        '/assets/aistudio/Apriyadi_Dwi_Hamdani_s-Recruitment-_How_To_Build_Recruitment_Procedures_Step_by_Step-Completion-Certificate_1505a8c6.pdf',
      competencies: {
        id: 'Pengetahuan umum rekrutmen, SDM, Requisition, Job Analysis & Job Publication, Screening, pembuatan Assessment, Selection Candidate, Offering Candidate, hingga Onboarding & Flowchart.',
        en: 'Recruitment fundamentals, Human Resources overview, Requisition, Job Analysis & Publication, Screening, Assessment design, Candidate Selection, Candidate Offering, and Onboarding & Flowchart.',
      },
    },
  ],
  languages: [
    {
      name: { id: 'Bahasa Indonesia', en: 'Bahasa Indonesia' },
      proficiency: { id: 'Fasih / Penutur Asli', en: 'Fluent' },
    },
    {
      name: { id: 'Bahasa Inggris', en: 'English' },
      proficiency: { id: 'Profesional', en: 'Professional' },
    },
  ],
};
