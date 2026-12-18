export type ReferenceGroup = "paper" | "incident";

export type PaperSubcategory = "Literature" | "Dataset" | "Hardware & Standard";

export interface ManuscriptReference {
  id: string;
  n: number;
  group: "paper";
  category: PaperSubcategory;
  benchmarkCohort?: string;
  authors: string;
  title: string;
  venue: string;
  url?: string;
}

export interface IncidentMarketSource {
  id: string;
  code: string;
  group: "incident";
  category: "Incident Report" | "Market & Industry";
  title: string;
  source: string;
  detail: string;
  url?: string;
}

export const BENCHMARK_COHORT_COUNT = 11;

export const MANUSCRIPT_REFERENCES: ManuscriptReference[] = [
  {
    id: "ref-1",
    n: 1,
    group: "paper",
    category: "Literature",
    authors:
      "J. Zhao, M. Liu, B. Zhang, X. Wang, D. Liu, J. Wang, P. Bai, C. Liu, Y. Sun, and Y. Zhu",
    title:
      "Review of lithium-ion battery fault features, diagnosis methods, and diagnosis procedures",
    venue: "IEEE Internet Things J., vol. 11, no. 11, pp. 18936–18950, Jun. 2024",
  },
  {
    id: "ref-2",
    n: 2,
    group: "paper",
    category: "Literature",
    authors: "J. Kong, J. Liu, J. Zhu, X. Zhang, K.-L. Tsui, Z. Peng, and D. Wang",
    title: "Review on lithium-ion battery PHM from the perspective of key PHM steps",
    venue: "Chin. J. Mech. Eng., vol. 37, no. 1, Jul. 2024, art. no. 71",
    url: "https://doi.org/10.1186/s10033-024-01055-z",
  },
  {
    id: "ref-3",
    n: 3,
    group: "paper",
    category: "Literature",
    authors:
      "S. S. Madani, Y. Shabeer, M. Fowler, S. Panchal, H. Chaoui, S. Mekhilef, S. X. Dou, and K. See",
    title:
      "Artificial intelligence and digital twin technologies for intelligent lithium-ion battery management systems: A comprehensive review of state estimation, lifecycle optimization, and cloud-edge integration",
    venue: "Batteries, vol. 11, no. 8, Aug. 2025, art. no. 298",
  },
  {
    id: "ref-4",
    n: 4,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "E-CUI (70 NCM811 Soft Short)",
    authors:
      "B. Cui, H. Wang, R. Li, L. Xiang, J. Du, H. Zhao, S. Li, X. Zhao, G. Yin, X. Cheng, Y. Ma, H. Huo, P. Zuo, G. Han, and C. Du",
    title:
      "Long-sequence voltage series forecasting for internal short circuit early detection of lithium-ion batteries",
    venue: "Patterns, vol. 4, no. 6, Jun. 2023, art. no. 100732",
    url: "https://doi.org/10.1016/j.patter.2023.100732",
  },
  {
    id: "ref-5",
    n: 5,
    group: "paper",
    category: "Literature",
    authors: "K. Zhang, X. Hu, Y. Liu, X. Lin, and W. Liu",
    title: "Multi-fault detection and isolation for lithium-ion battery systems",
    venue: "IEEE Trans. Power Electron., vol. 37, no. 1, pp. 971–989, Jan. 2022",
  },
  {
    id: "ref-6",
    n: 6,
    group: "paper",
    category: "Literature",
    authors: "K. Zhang, L. Jiang, Z. Deng, Y. Xie, J. Couture, X. Lin, J. Zhou, and X. Hu",
    title:
      "An early soft internal short-circuit fault diagnosis method for lithium-ion battery packs in electric vehicles",
    venue: "IEEE/ASME Trans. Mechatronics, vol. 28, no. 2, pp. 644–655, Apr. 2023",
  },
  {
    id: "ref-7",
    n: 7,
    group: "paper",
    category: "Literature",
    authors: "S. Dey, S. Mohon, P. Pisu, and B. Ayalew",
    title: "Sensor fault detection, isolation, and estimation in lithium-ion batteries",
    venue: "IEEE Trans. Control Syst. Technol., vol. 24, no. 6, pp. 2141–2149, Nov. 2016",
  },
  {
    id: "ref-8",
    n: 8,
    group: "paper",
    category: "Literature",
    authors: "R. Xiong, Q. Yu, W. Shen, C. Lin, and F. Sun",
    title: "A sensor fault diagnosis method for a lithium-ion battery pack in electric vehicles",
    venue: "IEEE Trans. Power Electron., vol. 34, no. 10, pp. 9709–9718, Oct. 2019",
  },
  {
    id: "ref-9",
    n: 9,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "XJTU Batch Cohort",
    authors: "F. Wang, Z. Zhai, Z. Zhao, Y. Di, and X. Chen",
    title:
      "Physics-informed neural network for lithium-ion battery degradation stable modeling and prognosis",
    venue: "Nature Commun., vol. 15, no. 1, May 2024, art. no. 4332",
  },
  {
    id: "ref-10",
    n: 10,
    group: "paper",
    category: "Literature",
    authors: "T. Chen, C. Zhang, W. Jing, E. Y. S. Foo, X. Lai, and N. Zeng",
    title:
      "State of health estimation for lithium-ion batteries using separable LogSparse self-attention transformer",
    venue: "IEEE Trans. Instrum. Meas., vol. 74, pp. 1–13, 2025",
    url: "https://doi.org/10.1109/TIM.2025.3552877",
  },
  {
    id: "ref-11",
    n: 11,
    group: "paper",
    category: "Literature",
    authors: "J. Chen, Q. Lu, X. Wang, H. Ge, and M. Xie",
    title:
      "A lithium-ion battery RUL prediction method based on ConvTrans and tAPE under capacity regeneration noise and low-dimensional time series data",
    venue: "IEEE Trans. Instrum. Meas., vol. 74, pp. 1–14, 2025, art. no. 3533414",
  },
  {
    id: "ref-12",
    n: 12,
    group: "paper",
    category: "Literature",
    authors: "J. Zhao, Z. Wang, Y. Wu, and A. F. Burke",
    title: "Predictive pretrained transformer (PPT) for real-time battery health diagnostics",
    venue: "Appl. Energy, vol. 377, Jan. 2025, art. no. 124746",
  },
  {
    id: "ref-13",
    n: 13,
    group: "paper",
    category: "Literature",
    authors: "J. Tian, X. Jie, J. Zhang, C. Huang, Y. Jiang, H. Luo, M.-Y. Chow, and S. Yin",
    title:
      "A transfer gated recurrent unit model for battery health monitoring under cross-domain conditions",
    venue: "IEEE Trans. Instrum. Meas., vol. 74, pp. 1–12, 2025, art. no. 3516612",
  },
  {
    id: "ref-14",
    n: 14,
    group: "paper",
    category: "Literature",
    authors:
      "Z. Shi, A.-W. Ibrahim, J. Xu, L. Zeng, H. M. H. Farh, A. A. Al-Shamma'a, and K. Ameur",
    title:
      "Enhanced remaining useful life prediction of lithium-ion battery based on a dual attention hybrid data-driven method",
    venue: "Sci. Rep., vol. 16, no. 1, Jan. 2026, art. no. 1303",
  },
  {
    id: "ref-15",
    n: 15,
    group: "paper",
    category: "Literature",
    authors:
      "C. F. Henao Villa, D. A. Garcia Arango, L. F. Garcés Giraldo, R. A. Meleán Romero, A. Valencia-Arias, and J. A. Velásquez Ochoa",
    title:
      "Artificial intelligence in complex manufacturing systems: A systematic review of validation rigor and deployment readiness in predictive maintenance",
    venue: "Information, vol. 17, no. 5, May 2026, art. no. 456",
  },
  {
    id: "ref-16",
    n: 16,
    group: "paper",
    category: "Literature",
    authors: "D. A. Andrioaia",
    title:
      "Predictive maintenance system to RUL prediction of Li-Ion batteries and identify the fault type of brushless DC electric motor from UAVs",
    venue: "Sensors, vol. 25, no. 15, Aug. 2025, art. no. 4782",
  },
  {
    id: "ref-17",
    n: 17,
    group: "paper",
    category: "Literature",
    authors: "E. Marsal, N. Martínez, A. Pérez Vega-Leal, F. Barrero, M. Hamdan, and M. G. Satué",
    title: "Automatic and versatile test bench for data collection on battery cells",
    venue: "Energies, vol. 18, no. 9, Apr. 2025, art. no. 2304",
  },
  {
    id: "ref-18",
    n: 18,
    group: "paper",
    category: "Literature",
    authors: "A. Ferrero and S. Salicone",
    title: "Measurement uncertainty",
    venue: "IEEE Instrum. Meas. Mag., vol. 9, no. 3, pp. 44–51, Jun. 2006",
  },
  {
    id: "ref-19",
    n: 19,
    group: "paper",
    category: "Literature",
    authors: "S. Shirmohammadi, L. Mari, and D. Petri",
    title: "On the commonly-used incorrect visual representation of accuracy and precision",
    venue: "IEEE Instrum. Meas. Mag., vol. 24, no. 1, pp. 45–49, Feb. 2021",
  },
  {
    id: "ref-20",
    n: 20,
    group: "paper",
    category: "Hardware & Standard",
    authors: "Joint Committee for Guides in Metrology (JCGM)",
    title: "Evaluation of measurement data—guide to the expression of uncertainty in measurement",
    venue: "BIPM Tech. Rep. JCGM 100:2008, 2008",
  },
  {
    id: "ref-21",
    n: 21,
    group: "paper",
    category: "Literature",
    authors:
      "J. Lubars, Y. Preger, V. De Angelis, L. Kassabian, I. Derin, V. R. Subramanian, and S. Verzi",
    title:
      "Evaluation of common battery lifetime prediction methods across a variety of public datasets",
    venue: "EES Batteries, Nov. 2026",
    url: "https://doi.org/10.1039/D6EB00104A",
  },
  {
    id: "ref-22",
    n: 22,
    group: "paper",
    category: "Literature",
    authors: "M. Zhu, P. Wang, B. Chen, C. Sun, and D. Jiang",
    title:
      "Leakage-resistant and sensor-aware evaluation of capacity-only online remaining-useful-life prediction across heterogeneous lithium-ion battery protocols",
    venue: "Batteries, vol. 12, no. 11, Nov. 2026, art. no. 484",
  },
  {
    id: "ref-23",
    n: 23,
    group: "paper",
    category: "Literature",
    authors:
      "V. Sulzer, P. Mohtat, A. Aitio, S. Lee, Y. T. Yeh, F. Steinbacher, M. U. Khan, J. W. Lee, J. B. Siegel, A. G. Stefanopoulou, and D. A. Howey",
    title: "The challenge and opportunity of battery lifetime prediction from field data",
    venue: "Joule, vol. 5, no. 8, pp. 1934–1955, Aug. 2021",
  },
  {
    id: "ref-24",
    n: 24,
    group: "paper",
    category: "Literature",
    authors:
      "K. A. Severson, P. M. Attia, N. Jin, N. Perkins, B. Jiang, Z. Yang, M. H. Chen, M. Aykol, P. K. Herring, D. Fraggedakis, M. Z. Bazant, S. J. Harris, W. C. Chueh, and R. D. Braatz",
    title: "Data-driven prediction of battery cycle life before capacity degradation",
    venue: "Nature Energy, vol. 4, no. 5, pp. 383–391, May 2019",
  },
  {
    id: "ref-25",
    n: 25,
    group: "paper",
    category: "Literature",
    authors: "W. Luan, H. Cai, X. Wang, and B. Zhao",
    title:
      "State of health estimation for lithium-ion batteries based on explainable feature fragments via graph attention network and bi-directional gated recurrent unit",
    venue: "Sensors, vol. 25, no. 19, Sep. 2025, art. no. 5953",
  },
  {
    id: "ref-26",
    n: 26,
    group: "paper",
    category: "Literature",
    authors: "D. P. Pau and A. Aniballi",
    title: "Tiny machine learning battery state-of-charge estimation hardware accelerated",
    venue: "Appl. Sci., vol. 14, no. 14, Jul. 2024, art. no. 6240",
  },
  {
    id: "ref-27",
    n: 27,
    group: "paper",
    category: "Literature",
    authors: "S. Giazitzis, M. Sakwa, S. Leva, E. Ogliari, S. Badha, and F. Rosetti",
    title:
      "A case study of a tiny machine learning application for battery state-of-charge estimation",
    venue: "Electronics, vol. 13, no. 10, May 2024, art. no. 1964",
  },
  {
    id: "ref-28",
    n: 28,
    group: "paper",
    category: "Literature",
    authors: "W. Li, M. Rentemeister, J. Badeda, D. Jöst, D. Schulte, and D. U. Sauer",
    title:
      "Digital twin for battery systems: Cloud battery management system with online state-of-charge and state-of-health estimation",
    venue: "J. Energy Storage, vol. 30, Aug. 2020, art. no. 101557",
  },
  {
    id: "ref-29",
    n: 29,
    group: "paper",
    category: "Literature",
    authors: "J. Xie, R. Yang, S.-Y. R. Hui, and H. D. Nguyen",
    title:
      "Dual digital twin: Cloud–edge collaboration with Lyapunov-based incremental learning in EV batteries",
    venue: "Appl. Energy, vol. 355, Feb. 2024, art. no. 122237",
  },
  {
    id: "ref-30",
    n: 30,
    group: "paper",
    category: "Dataset",
    authors: "F. Wang",
    title:
      "Project—physics-informed neural network for lithium-ion battery degradation stable modeling and prognosis [Dataset]",
    venue: "Zenodo, 2024",
    url: "https://doi.org/10.5281/zenodo.10963339",
  },
  {
    id: "ref-31",
    n: 31,
    group: "paper",
    category: "Dataset",
    authors:
      "B. Cui, H. Wang, R. Li, L. Xiang, J. Du, H. Zhao, S. Li, X. Zhao, G. Yin, X. Cheng, Y. Ma, H. Huo, P. Zuo, G. Han, and C. Du",
    title:
      "Long-sequence voltage series forecasting for internal short circuit early detection of lithium-ion batteries [Dataset]",
    venue: "Zenodo, 2023",
    url: "https://doi.org/10.5281/zenodo.7703318",
  },
  {
    id: "ref-32",
    n: 32,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "Tongji / KIT Relaxation Cohort",
    authors:
      "J. Zhu, Y. Wang, Y. Huang, R. Bhushan Gopaluni, Y. Cao, M. Heere, M. J. Mühlbauer, L. Mereacre, H. Dai, X. Liu, A. Senyshyn, X. Wei, M. Knapp, and H. Ehrenberg",
    title:
      "Data-driven capacity estimation of commercial lithium-ion batteries from voltage relaxation",
    venue: "Nature Commun., vol. 13, no. 1, Apr. 2022, art. no. 2261",
  },
  {
    id: "ref-33",
    n: 33,
    group: "paper",
    category: "Dataset",
    authors: "J. Zhu et al.",
    title:
      "Data-driven capacity estimation of commercial lithium-ion batteries from voltage relaxation [Dataset]",
    venue: "Zenodo, 2022",
    url: "https://doi.org/10.5281/zenodo.6405084",
  },
  {
    id: "ref-34",
    n: 34,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "Stanford / Catenaro",
    authors: "E. Catenaro and S. Onori",
    title:
      "Experimental data of lithium-ion batteries under galvanostatic discharge tests at different rates and temperatures of operation",
    venue: "Data Brief, vol. 35, Apr. 2021, art. no. 106894",
  },
  {
    id: "ref-35",
    n: 35,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "Samsung INR18650-25R (28 Cells)",
    authors: "Y. J. Jeong",
    title: "A unified deep learning framework for high-performance RUL prediction [Dataset]",
    venue: "Mendeley Data, V1, Jul. 2025",
    url: "https://doi.org/10.17632/npjy7vdgky.1",
  },
  {
    id: "ref-36",
    n: 36,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "NASA PCoE Cycling (B0005–B0018)",
    authors: "B. Saha and K. Goebel",
    title: "Battery data set [Dataset]",
    venue: "NASA Ames Prognostics Data Repository, 2007",
    url: "https://data.nasa.gov/dataset/li-ion-battery-aging-datasets",
  },
  {
    id: "ref-37",
    n: 37,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "NASA Randomized Usage",
    authors: "B. Bole, C. Kulkarni, and M. Daigle",
    title: "Randomized battery usage data set [Dataset]",
    venue: "NASA Ames Prognostics Center of Excellence (PCoE), 2014",
    url: "https://www.nasa.gov/intelligent-systems-division/discovery-and-systems-health/pcoe/pcoe-data-set-repository/",
  },
  {
    id: "ref-38",
    n: 38,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "RWTH ISEA 48-Cell NMC",
    authors: "D. U. Sauer",
    title:
      "Time-series cyclic aging data on 48 commercial NMC/graphite Sanyo/Panasonic UR18650E cylindrical cells [Dataset]",
    venue: "RWTH Publications, RWTH Aachen University, 2021",
    url: "https://doi.org/10.18154/RWTH-2021-04545",
  },
  {
    id: "ref-39",
    n: 39,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "PTB Thermal Abuse",
    authors: "A. Stein, D. Kehl, C. Jackmann, S. Essmann, F. Lienesch, and M. Kurrat",
    title:
      "Research data for the publication “thermal electrical tests for battery safety standardization” [Dataset]",
    venue: "Physikalisch-Technische Bundesanstalt (PTB), 2023",
    url: "https://doi.org/10.7795/720.20221021",
  },
  {
    id: "ref-40",
    n: 40,
    group: "paper",
    category: "Literature",
    authors: "A. Stein, D. Kehl, C. Jackmann, S. Essmann, F. Lienesch, and M. Kurrat",
    title: "Thermal electrical tests for battery safety standardization",
    venue: "Energies, vol. 15, no. 21, Nov. 2022, art. no. 7930",
    url: "https://doi.org/10.3390/en15217930",
  },
  {
    id: "ref-41",
    n: 41,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "ARTS Lab Samsung 30Q",
    authors: "ARTS Laboratory",
    title: "Dataset: Cycling with strain monitoring for Samsung 30Q cell [Dataset]",
    venue: "GitHub Repository",
    url: "https://github.com/ARTS-Laboratory/dataset-cycling-with-strain-monitoring-for-samsung-30Q-cell",
  },
  {
    id: "ref-42",
    n: 42,
    group: "paper",
    category: "Dataset",
    benchmarkCohort: "McMaster LG 18650HG2",
    authors: "P. Kollmeyer, M. Naguib, and M. Skells",
    title: "LG 18650HG2 Li-Ion battery data [Dataset]",
    venue: "Mendeley Data, V2, 2020",
    url: "https://doi.org/10.17632/b5mj79w5w9.2",
  },
  {
    id: "ref-43",
    n: 43,
    group: "paper",
    category: "Literature",
    authors: "S. Bockrath, V. Lorentz, and M. Pruckner",
    title:
      "State of health estimation of lithium-ion batteries with a temporal convolutional neural network using partial load profiles",
    venue: "Appl. Energy, vol. 329, Jan. 2023, art. no. 120307",
  },
  {
    id: "ref-44",
    n: 44,
    group: "paper",
    category: "Literature",
    authors: "R. S. Kumar, A. R. Singh, P. L. Narayana, V. S. Chandrika, M. Bajaj, and I. Zaitsev",
    title:
      "Hybrid machine learning framework for predictive maintenance and anomaly detection in lithium-ion batteries using enhanced random forest",
    venue: "Sci. Rep., vol. 15, no. 1, Feb. 2025, art. no. 6243",
  },
  {
    id: "ref-45",
    n: 45,
    group: "paper",
    category: "Literature",
    authors: "L. Ren, Y. Liu, X. Wang, J. Lu, and M. J. Deen",
    title:
      "Cloud–edge-based lightweight temporal convolutional networks for remaining useful life prediction in IIoT",
    venue: "IEEE Internet Things J., vol. 8, no. 16, pp. 12578–12587, Aug. 2021",
  },
  {
    id: "ref-46",
    n: 46,
    group: "paper",
    category: "Literature",
    authors: "L. Ren, J. Dong, X. Wang, Z. Meng, L. Zhao, and M. J. Deen",
    title:
      "A data-driven Auto-CNN-LSTM prediction model for lithium-ion battery remaining useful life",
    venue: "IEEE Trans. Ind. Informat., vol. 17, no. 5, pp. 3478–3487, May 2021",
  },
  {
    id: "ref-47",
    n: 47,
    group: "paper",
    category: "Literature",
    authors: "X. Wang, L. T. Yang, E. Cao, L. Guo, L. Ren, and M. J. Deen",
    title:
      "A tensor-based t-SVD-LSTM remaining useful life prediction model for industrial intelligence",
    venue: "IEEE Trans. Ind. Informat., vol. 19, no. 1, pp. 973–983, Jan. 2023",
  },
  {
    id: "ref-48",
    n: 48,
    group: "paper",
    category: "Literature",
    authors: "Q. Yu, L. Dai, R. Xiong, Z. Chen, X. Zhang, and W. Shen",
    title:
      "Current sensor fault diagnosis method based on an improved equivalent circuit battery model",
    venue: "Appl. Energy, vol. 310, Mar. 2022, art. no. 118588",
  },
  {
    id: "ref-49",
    n: 49,
    group: "paper",
    category: "Literature",
    authors: "T. Lan, Z.-W. Gao, H. Yin, and Y. Liu",
    title: "A sensor-fault-estimation method for lithium-ion batteries in electric vehicles",
    venue: "Sensors, vol. 23, no. 18, Sep. 2023, art. no. 7737",
  },
  {
    id: "ref-50",
    n: 50,
    group: "paper",
    category: "Literature",
    authors: "Y. Xu, X. Ge, and W. Shen",
    title:
      "Multi-objective nonlinear observer design for multi-fault detection of lithium-ion battery in electric vehicles",
    venue: "Appl. Energy, vol. 362, May 2024, art. no. 122989",
  },
  {
    id: "ref-51",
    n: 51,
    group: "paper",
    category: "Literature",
    authors: "D. Shen, C. Lyu, D. Yang, G. Hinds, and L. Wang",
    title:
      "Connection fault diagnosis for lithium-ion battery packs in electric vehicles based on mechanical vibration signals and broad belief network",
    venue: "Energy, vol. 274, Jul. 2023, art. no. 127291",
  },
  {
    id: "ref-52",
    n: 52,
    group: "paper",
    category: "Literature",
    authors: "D. Shen, C. Lyu, D. Yang, G. Hinds, S. Xu, and M. Bai",
    title:
      "Detection of connection faults and estimation of contact resistance in lithium-ion battery packs with canonical variable analysis and local Mahalanobis distance",
    venue: "Energy, vol. 318, Mar. 2025, art. no. 134625",
  },
  {
    id: "ref-53",
    n: 53,
    group: "paper",
    category: "Literature",
    authors: "F. Shen, G. Dong, Z. Zhu, L. Sun, and Y. Lou",
    title:
      "An online model-based diagnosis method for micro-short circuits in series-connected lithium-ion battery packs",
    venue: "IEEE Trans. Ind. Electron., vol. 72, no. 12, pp. 13141–13150, Dec. 2025",
  },
  {
    id: "ref-54",
    n: 54,
    group: "paper",
    category: "Literature",
    authors: "X. Gu, Y. Shang, Y. Kang, J. Li, Z. Mao, and C. Zhang",
    title:
      "An early minor-fault diagnosis method for lithium-ion battery packs based on unsupervised learning",
    venue: "IEEE/CAA J. Autom. Sinica, vol. 10, no. 3, pp. 810–812, Mar. 2023",
  },
  {
    id: "ref-55",
    n: 55,
    group: "paper",
    category: "Literature",
    authors: "J. Li, Y. Che, Y. Zheng, K. Zhang, and X. Hu",
    title:
      "Battery fault detection and early warning for electric vehicles: A deep learning-powered end-to-end solution",
    venue: "IEEE Trans. Transp. Electrific., vol. 11, no. 6, pp. 13898–13909, Dec. 2025",
  },
  {
    id: "ref-56",
    n: 56,
    group: "paper",
    category: "Literature",
    authors:
      "P. M. Attia, A. Bills, F. Brosa Planella, P. Dechent, G. dos Reis, M. Dubarry, P. Gasper, R. Gilchrist, S. Greenbank, D. Howey, O. Liu, E. Khoo, Y. Preger, A. Soni, S. Sripad, A. G. Stefanopoulou, and V. Sulzer",
    title: "Review—“knees” in lithium-ion battery aging trajectories",
    venue: "J. Electrochem. Soc., vol. 169, no. 6, Jun. 2022, art. no. 060517",
  },
  {
    id: "ref-57",
    n: 57,
    group: "paper",
    category: "Literature",
    authors: "H. Zhang, X. Gui, S. Zheng, Z. Lu, Y. Li, and J. Bian",
    title: "BatteryML: An open-source platform for machine learning on battery degradation",
    venue: "Proc. Int. Conf. Learn. Represent. (ICLR), 2024, arXiv:2310.14714",
  },
  {
    id: "ref-58",
    n: 58,
    group: "paper",
    category: "Literature",
    authors: "H. Zhang, Y. Li, S. Zheng, Z. Lu, X. Gui, W. Xu, and J. Bian",
    title:
      "Battery lifetime prediction across diverse ageing conditions with inter-cell deep learning",
    venue: "Nature Mach. Intell., vol. 7, no. 2, pp. 270–277, Feb. 2025",
  },
  {
    id: "ref-59",
    n: 59,
    group: "paper",
    category: "Literature",
    authors: "R. Tan, W. Hong, J. Tang, X. Lu, R. Ma, X. Zheng, J. Li, J. Huang, and T.-Y. Zhang",
    title: "BatteryLife: A comprehensive dataset and benchmark for battery life prediction",
    venue: "Proc. 31st ACM SIGKDD Conf. Knowl. Discovery Data Mining (KDD), 2025",
  },
  {
    id: "ref-60",
    n: 60,
    group: "paper",
    category: "Literature",
    authors: "J. Lu, R. Xiong, J. Tian, C. Wang, and F. Sun",
    title:
      "Deep learning to estimate lithium-ion battery state of health without additional degradation experiments",
    venue: "Nature Commun., vol. 14, no. 1, May 2023, art. no. 2760",
  },
  {
    id: "ref-61",
    n: 61,
    group: "paper",
    category: "Literature",
    authors: "Q. Wang, M. Ye, X. Cai, D. U. Sauer, and W. Li",
    title:
      "Transferable data-driven capacity estimation for lithium-ion batteries with deep learning: A case study from laboratory to field applications",
    venue: "Appl. Energy, vol. 350, Nov. 2023, art. no. 121747",
  },
  {
    id: "ref-62",
    n: 62,
    group: "paper",
    category: "Literature",
    authors: "A. Devie, G. Baure, and M. Dubarry",
    title:
      "Intrinsic variability in the degradation of a batch of commercial 18650 lithium-ion cells",
    venue: "Energies, vol. 11, no. 5, Apr. 2018, art. no. 1031",
    url: "https://doi.org/10.3390/en11051031",
  },
  {
    id: "ref-63",
    n: 63,
    group: "paper",
    category: "Literature",
    authors:
      "A. Blömeke, R. Borges, M. Sonnet, N. Hörnschemeyer, D. Wasylowski, F. Ringbeck, and D. U. Sauer",
    title: "Battery heater board for precise temperatures during tests",
    venue: "HardwareX, vol. 22, Jun. 2025, art. no. e00655",
  },
  {
    id: "ref-64",
    n: 64,
    group: "paper",
    category: "Literature",
    authors:
      "X. Lin, H. E. Perez, J. B. Siegel, A. G. Stefanopoulou, Y. Li, R. D. Anderson, Y. Ding, and M. P. Castanier",
    title:
      "Online parameterization of lumped thermal dynamics in cylindrical lithium ion batteries for core temperature estimation and health monitoring",
    venue: "IEEE Trans. Control Syst. Technol., vol. 21, no. 5, pp. 1745–1755, Sep. 2013",
  },
  {
    id: "ref-65",
    n: 65,
    group: "paper",
    category: "Literature",
    authors: "M. Zucca, M. Hassanzadeh, D. Signorino, and U. Pogliano",
    title: "Uncertainty evaluation of a supercapacitor equivalent circuit parameters",
    venue: "IEEE Trans. Instrum. Meas., vol. 74, pp. 1–9, 2025, art. no. 1502509",
  },
  {
    id: "ref-66",
    n: 66,
    group: "paper",
    category: "Hardware & Standard",
    authors: "Joint Committee for Guides in Metrology (JCGM)",
    title:
      "Evaluation of measurement data—supplement 1 to the “guide to the expression of uncertainty in measurement”—propagation of distributions using a Monte Carlo method",
    venue: "BIPM Tech. Rep. JCGM 101:2008, 2008",
  },
  {
    id: "ref-67",
    n: 67,
    group: "paper",
    category: "Hardware & Standard",
    authors: "Texas Instruments",
    title: "INA219 Zero-Drift, Bidirectional Current/Power Monitor With I²C Interface",
    venue: "Datasheet SBOS448G, Dec. 2015",
    url: "https://www.ti.com/lit/ds/symlink/ina219.pdf",
  },
  {
    id: "ref-68",
    n: 68,
    group: "paper",
    category: "Hardware & Standard",
    authors: "Analog Devices (Maxim Integrated)",
    title: "DS18B20 Programmable Resolution 1-Wire Digital Thermometer",
    venue: "Datasheet 19-7487, 2019",
    url: "https://www.analog.com/media/en/technical-documentation/data-sheets/ds18b20.pdf",
  },
  {
    id: "ref-69",
    n: 69,
    group: "paper",
    category: "Hardware & Standard",
    authors: "Aosong Electronics Co., Ltd.",
    title: "DHT11 Digital Humidity and Temperature Sensor Datasheet (ver. 2018)",
    venue: "Guangzhou, China, 2018",
    url: "https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf",
  },
  {
    id: "ref-70",
    n: 70,
    group: "paper",
    category: "Literature",
    authors:
      "E. Peltonen, I. Ahmad, A. Aral, M. Capobianco, A. Y. Ding, F. Gil-Castiñeira, E. Gilman, E. Harjula, M. Jurmu, T. Karvonen, M. Kelanti, T. Leppänen, L. Lovén, T. Mikkonen, N. Mohan, P. Nurmi, S. Pirttikangas, P. Sroka, S. Tarkoma, and T. Yang",
    title: "The many faces of edge intelligence",
    venue: "IEEE Access, vol. 10, pp. 104769–104782, 2022",
  },
  {
    id: "ref-71",
    n: 71,
    group: "paper",
    category: "Literature",
    authors: "W. Shi, J. Cao, Q. Zhang, Y. Li, and L. Xu",
    title: "Edge computing: Vision and challenges",
    venue: "IEEE Internet Things J., vol. 3, no. 5, pp. 637–646, Oct. 2016",
  },
  {
    id: "ref-72",
    n: 72,
    group: "paper",
    category: "Hardware & Standard",
    authors: "Samsung SDI Co., Ltd.",
    title:
      "Specification of Product: Lithium-Ion Rechargeable Cell for Power Tools, Model INR18650-25R",
    venue: "Yongin-si, South Korea, Mar. 2014 (rev. 2014)",
  },
  {
    id: "ref-73",
    n: 73,
    group: "paper",
    category: "Hardware & Standard",
    authors: "GW Instek (Good Will Instrument Co., Ltd.)",
    title: "GPD-3303D Programmable Linear DC Power Supply User Manual and Datasheet",
    venue: "New Taipei City, Taiwan, 2021 (rev. 2021)",
    url: "https://www.gwinstek.com/en-global/products/detail/GPD-Series",
  },
  {
    id: "ref-74",
    n: 74,
    group: "paper",
    category: "Literature",
    authors: "L. Breiman",
    title: "Random forests",
    venue: "Mach. Learn., vol. 45, no. 1, pp. 5–32, Oct. 2001",
  },
  {
    id: "ref-75",
    n: 75,
    group: "paper",
    category: "Literature",
    authors: "G. L. Plett",
    title:
      "Extended Kalman filtering for battery management systems of LiPB-based HEV battery packs—Part 3. State and parameter estimation",
    venue: "J. Power Sources, vol. 134, no. 2, pp. 277–292, Aug. 2004",
  },
  {
    id: "ref-76",
    n: 76,
    group: "paper",
    category: "Literature",
    authors: "E. S. Page",
    title: "Continuous inspection schemes",
    venue: "Biometrika, vol. 41, no. 1–2, pp. 100–115, Jun. 1954",
  },
];

export const INCIDENT_AND_MARKET_SOURCES: IncidentMarketSource[] = [
  {
    id: "src-1",
    code: "S1",
    group: "incident",
    category: "Incident Report",
    title: "Daejeon NIRS National Data Center UPS Fire (647 Systems Down)",
    source: "Korea Times (27 Sep 2025); Asia Economy (28 Sep 2025); Yonhap News",
    detail:
      "~11-year-old UPS battery passed routine inspection before catching fire and knocking ~1/3 of government systems offline.",
  },
  {
    id: "src-2",
    code: "S2",
    group: "incident",
    category: "Incident Report",
    title: "Pangyo Kakao Data Center Backup Battery Fire (43M Offline)",
    source: "Korea Times (16 Oct 2022); Data Center Knowledge (24 Oct 2022)",
    detail: "0 BMS alerts reported before fire according to the battery manufacturer's statement.",
  },
  {
    id: "src-3",
    code: "S3",
    group: "incident",
    category: "Incident Report",
    title: "Moss Landing Vistra 300 MW Grid BESS Fire (~100,000 Batteries)",
    source: "US EPA; Fortune (17 Jan 2025)",
    detail:
      "~55% of facility battery modules damaged in thermal runaway fire, prompting local evacuations.",
  },
  {
    id: "src-4",
    code: "S4",
    group: "incident",
    category: "Incident Report",
    title: "Al-Bagour Specialized Hospital UPS Explosion (4 ICU Patients Moved)",
    source: "Youm7 (13 Sep 2026); Egypt Telegraph (14 Sep 2026)",
    detail: "Sudden UPS battery failure forced emergency ICU power disruption in Menoufia, Egypt.",
  },
  {
    id: "src-5",
    code: "S5",
    group: "incident",
    category: "Incident Report",
    title: "Ismailia Apartment E-Scooter Lithium Battery Fire",
    source: "Copts Today (24 Jan 2026 — cause under investigation)",
    detail: "Apartment fire attributed to a charging lithium-ion e-scooter battery pack.",
  },
  {
    id: "src-6",
    code: "S6",
    group: "incident",
    category: "Incident Report",
    title: "Spain April 2025 Blackout Telecom Impact",
    source: "GSMA (Iberian grid collapse analysis)",
    detail:
      "Cellular towers on 4–6 h backup batteries went offline 4–8 h into the blackout; over half of subscribers lost coverage.",
  },
  {
    id: "src-7",
    code: "S7",
    group: "incident",
    category: "Incident Report",
    title: "California PSPS Telecom Outages (700+ Towers Offline)",
    source: "KTVU / FCC Report (13 Nov 2019)",
    detail:
      "Over 700 cellular towers went offline during utility power shutoff; thousands could not reach 911.",
  },
  {
    id: "src-8",
    code: "S8",
    group: "incident",
    category: "Incident Report",
    title: "Egypt Telecom Backup Fleet (~25,000 Towers)",
    source: "Al Borsa (25 Jun 2014)",
    detail:
      "2–4 h battery backup baseline degrading rapidly above 25 °C ambient summer temperatures.",
  },
  {
    id: "src-9",
    code: "S9",
    group: "incident",
    category: "Market & Industry",
    title: "Global EV Battery Deployment Growth (1.2 → 3 → 4–5 TWh)",
    source: "International Energy Agency (IEA) Global EV Outlook",
    detail:
      "Global lithium-ion EV demand scales from 1.2 TWh (2025) to ~3 TWh (2030) and 4–5 TWh (2035).",
    url: "https://www.iea.org/reports/global-ev-outlook-2026",
  },
  {
    id: "src-10",
    code: "S10",
    group: "incident",
    category: "Market & Industry",
    title: "Data Center UPS Outage Frequency & Financial Severity",
    source: "Uptime Institute Annual Outage Analysis 2025 (via Data Center Knowledge, May 2025)",
    detail:
      "42% of power outages caused by UPS failure; 54% of outages cost > $100,000 and 20% exceed $1,000,000.",
  },
  {
    id: "src-11",
    code: "S11",
    group: "incident",
    category: "Market & Industry",
    title: "Global Unplanned Downtime Cost ($1.4T/yr)",
    source: "Siemens Senseye — The True Cost of Downtime (2024)",
    detail:
      "Unplanned downtime costs the Fortune Global 500 11% of annual revenue ($695M/yr at a large auto plant).",
  },
  {
    id: "src-12",
    code: "S12",
    group: "incident",
    category: "Market & Industry",
    title: "Predictive Maintenance ROI & Downtime Reduction Benchmarks",
    source:
      "US DOE FEMP O&M Best Practices Guide (Release 3.0, p. 5.4); Deloitte Predictive Maintenance",
    detail: "70–75% fewer breakdowns, 35–45% less downtime, 25–30% lower O&M cost, and ~10× ROI.",
    url: "https://www.osti.gov/biblio/1220381",
  },
  {
    id: "src-13",
    code: "S13",
    group: "incident",
    category: "Market & Industry",
    title: "Battery Lab Cycler & EIS Analyzer Equipment Pricing",
    source: "LabX Lithium-Ion Battery Lab Equipment Price Review",
    detail:
      "$5K–50K cyclers and $10K–70K+ EIS analyzers vs. $94 calibrated Raspberry Pi 5 edge node.",
  },
  {
    id: "src-14",
    code: "S14",
    group: "incident",
    category: "Market & Industry",
    title: "PdM & BMS Market Expansion ($14.2B→$98.1B & $9.1B→$22.0B)",
    source: "Grand View Research (PdM 2025–2033); MarketsandMarkets (BMS 2024–2029)",
    detail: "27.9% CAGR in predictive maintenance and 19.3% CAGR in battery management systems.",
  },
  {
    id: "src-15",
    code: "S15",
    group: "incident",
    category: "Market & Industry",
    title: "Egypt Utility-Scale BESS Rollout (Abydos 300 MWh & 1.5 GWh Pipeline)",
    source: "Energy-Storage.news (15 Jul 2025); Enerdata (15 Dec 2026); MathWorks PdM E-Book",
    detail:
      "First large Egypt BESS (300 MWh Abydos) live Jul 2025, 1.5 GWh pipeline for 2027, plus MathWorks 5-step PdM workflow.",
  },
];

export const OUR_PREPRINT_CITATIONS = {
  ieee: `A. M. Abdel-Haii, R. Y. Mohamed, and A. M. Adel, "Calibration-Audited Dual-Branch Edge Diagnostics for Lithium-Ion Battery Prognostics and Fault Isolation on ARM64 Hardware," Assiut STEM School (Group 14335), Preprint, 2026. DOI: 10.13140/RG.2.2.26464.32009.`,
  bibtex: `@article{abdelhaii2026calibration,
  author  = {Abdel-Haii, Amr Mousa and Mohamed, Radwan Yahia and Adel, Abdalrhman Mohamed},
  title   = {Calibration-Audited Dual-Branch Edge Diagnostics for Lithium-Ion Battery Prognostics and Fault Isolation on ARM64 Hardware},
  institution = {Assiut STEM School (Group 14335)},
  year    = {2026},
  doi     = {10.13140/RG.2.2.26464.32009},
  url     = {https://pdm.engineer}
}`,
} as const;
