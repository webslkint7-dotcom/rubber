import 'dotenv/config';
import argon2 from 'argon2';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

async function seed(): Promise<void> {
  const pool = mysql.createPool({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    charset: 'utf8mb4',
    multipleStatements: false,
  });

  const conn = await pool.getConnection();

  try {
    console.log('Seeding RubberMatters / RubberNeu database (full synchronized dataset)...');

    // 1. Users (Argon2id hashed passwords)
    const adminHash = await argon2.hash('Admin@Rubber2026!', { type: argon2.argon2id });
    const editorHash = await argon2.hash('Editor@Rubber2026!', { type: argon2.argon2id });
    const customerHash = await argon2.hash('Customer@Rubber2026!', { type: argon2.argon2id });

    await conn.execute(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
      [
        'Dr. Kasun Perera', 'admin@rubberneu.com', adminHash, 'admin',
        'Nimali Fernando', 'editor@rubberneu.com', editorHash, 'editor',
        'Ruwan Silva', 'customer@rubberneu.com', customerHash, 'customer',
      ]
    );

    // 2. Technical Articles (15 articles across all 5 categories)
    const articles = [
      [
        'Viscoelasticity and Glass Transition in Elastomer Networks',
        'viscoelasticity-glass-transition-elastomer-networks',
        'rubber_technology',
        'Engineering overview of Tg, tan delta damping behavior, and crosslink density effects across NR, SBR, and FKM.',
        "Elastomers exhibit time- and temperature-dependent mechanical behavior governed by chain mobility above the glass transition temperature (Tg).\n\nUnderstanding the storage modulus (E') and loss modulus (E'') across service frequencies enables reliable seal, bushing, and vibration mount design.\n\nAt temperatures below Tg, segmental motion freezes and the elastomer transitions into a rigid glassy state. Selecting polymers with appropriate Tg margins ensures sealing integrity in low-temperature aerospace and automotive environments.",
        '/assets/images/Rubber_technology_manufacturing_…_48a4cf8b.webp',
        '/assets/diagrams/viscoelastic-curve-preview.svg',
        '/assets/pdfs/viscoelasticity-elastomers.pdf',
        '2026-11-10 09:00:00',
      ],
      [
        'Silica-Silane vs Carbon Black Reinforcement in Tread Compounds',
        'silica-silane-vs-carbon-black-tread-compounds',
        'compounding',
        'Comparative compounding study on rolling resistance, wet grip, and Payne effect mitigation using TESPT coupling agents.',
        "Precipitated silica combined with bifunctional organosilanes (TESPT) reduces hysteresis at 60°C while maintaining wet traction at 0°C.\n\nProper silanization temperature control (145°C–155°C) in internal mixers is critical to complete the silica-silane coupling reaction while preventing premature scorch from sulfur donation.\n\nCompared to N330 HAF carbon black, well-silanized silica networks exhibit a lower Payne effect (ΔG') at moderate dynamic strain amplitudes.",
        '/assets/images/Rubber_compounding_in_industrial…_83d7b828.webp',
        '/assets/diagrams/silica-silane-preview.svg',
        '/assets/pdfs/silica-silane-compounding.pdf',
        '2026-11-15 09:00:00',
      ],
      [
        'Moving Die Rheometer (MDR) Cure Kinetics & Scorch Analysis',
        'mdr-cure-kinetics-scorch-analysis',
        'testing_characterization',
        'Interpreting ML, MH, ts2, and t90 parameters under ASTM D5289 and ISO 6502 for quality assurance.',
        'Modern Moving Die Rheometers measure torque response under isothermal oscillatory shear (typically ±0.5° arc at 1.67 Hz).\n\nTracking ML (minimum torque), ts2 (scorch safety time), and t90 (90% optimum cure time) ensures batch-to-batch consistency in compression, transfer, and injection moulding lines.',
        '/assets/images/Testing_rubber_sample_in_rheometer_0d27f506.webp',
        '/assets/diagrams/mdr-rheocurve-preview.svg',
        '/assets/pdfs/mdr-cure-kinetics.pdf',
        '2026-11-22 09:00:00',
      ],
      [
        'REACH, RoHS & FDA 21 CFR 177.2600 Compliance for Moulded Seals',
        'reach-rohs-fda-compliance-moulded-seals',
        'compliance',
        'Regulatory checklist for nitrosamine-free curing, PAH limits in extender oils, and food-contact elastomer extractables.',
        'Global OEMs require strict chemical traceability of curatives, antidegradants, and process oils.\n\nReplacing secondary amine accelerators with TBzTD or ZBEC eliminates regulated N-nitrosamines, while TDAE and MES extender oils meet EU PAH thresholds.',
        '/assets/images/Scientist_examining_polymer_mate…_08159fe3.webp',
        '/assets/diagrams/compliance-matrix-preview.svg',
        '/assets/pdfs/elastomer-regulatory-compliance.pdf',
        '2026-11-28 09:00:00',
      ],
      [
        'Devulcanization & Bio-Based Plasticizers in Circular Rubber Manufacturing',
        'devulcanization-bio-plasticizers-circular-rubber',
        'sustainability',
        'Evaluating thermomechanical devulcanization of post-industrial EPDM scrap and epoxidized vegetable oil plasticizers.',
        'Selective scission of polysulfidic (S–Sx) crosslinks in twin-screw extruders preserves polymer backbone molecular weight, allowing up to 25 phr re-incorporation into non-critical industrial profiles without severe tensile loss.',
        '/assets/images/Sustainable_rubber_manufacturing…_53bdd14e.webp',
        '/assets/diagrams/circular-rubber-preview.svg',
        '/assets/pdfs/sustainable-rubber-compounding.pdf',
        '2026-12-02 09:00:00',
      ],
      [
        'Peroxide vs Sulfur Vulcanization in High-Temperature EPDM Seals',
        'peroxide-vs-sulfur-vulcanization-epdm-seals',
        'compounding',
        'Comparing C–C peroxide crosslinks against mono/polysulfidic networks for compression set and steam resistance.',
        'Peroxide-cured EPDM forms thermally stable carbon–carbon (C–C) crosslinks that resist chain reversion and compression set up to 150°C continuous service.',
        '/assets/images/Industrial_laboratory_rubber_vul…_ab3b6da1.webp',
        '/assets/diagrams/mdr-rheocurve-preview.svg',
        '/assets/pdfs/epdm-peroxide-cure.pdf',
        '2026-12-03 09:00:00',
      ],
      [
        'Elastomer Chemical Compatibility & Fluid Swell Modeling',
        'elastomer-chemical-compatibility-fluid-swell',
        'rubber_technology',
        'Hansen solubility parameter matching for NBR, HNBR, FKM, and FFKM in fuels, hydraulic oils, and sour gas.',
        'Volumetric swell and hardness loss in aggressive fluids correlate strongly with the Hansen Solubility Parameter distance (Ra) between polymer and fluid.',
        '/assets/images/Laboratory_bottle_with_rubber_sa…_c005268f.webp',
        '/assets/diagrams/viscoelastic-curve-preview.svg',
        '/assets/pdfs/fluid-swell-modeling.pdf',
        '2026-12-04 09:00:00',
      ],
      [
        'Ozone Cracking Mechanisms & Static/Dynamic Chamber Testing',
        'ozone-cracking-mechanisms-chamber-testing',
        'testing_characterization',
        'Evaluating 6PPD antiozonants and microcrystalline wax bloom under ASTM D1149 and ISO 1431-1.',
        'Unsaturated diene rubbers (NR, SBR, NBR) are susceptible to ozone scission under tensile strain above a critical threshold.',
        '/assets/images/Rubber_ozone_testing_chamber_496118c1.webp',
        '/assets/diagrams/silica-silane-preview.svg',
        '/assets/pdfs/ozone-chamber-testing.pdf',
        '2026-12-05 09:00:00',
      ],
      [
        'EN 45545-2 Fire, Smoke & Toxicity Compliance for Rail Elastomers',
        'en-45545-2-fire-smoke-toxicity-rail-elastomers',
        'compliance',
        'Formulating halogen-free flame-retardant EPDM and silicone compounds using ATH and intumescent systems for HL2/HL3.',
        'Railway gangway bellows, window profiles, and door seals must meet strict EN 45545-2 Requirement Sets (R1, R22, R23) for Hazard Levels HL1 through HL3.',
        '/assets/images/Engineer_examining_rubber_specimens_0f9875b9.webp',
        '/assets/diagrams/compliance-matrix-preview.svg',
        '/assets/pdfs/en-45545-rail-elastomers.pdf',
        '2026-12-06 09:00:00',
      ],
      [
        'EUDR Deforestation-Free Geolocation & Natural Rubber Traceability',
        'eudr-deforestation-free-natural-rubber-traceability',
        'sustainability',
        'Implementing smallholder polygon mapping, batch segregation, and Due Diligence Statements for RSS and SLR rubber.',
        'Under the EU Deforestation Regulation (EUDR), natural rubber exporters and industrial OEMs must verify that raw rubber plots were not deforested after December 31, 2020.',
        '/assets/images/Harvesting_natural_rubber_from_tree_2627ace9.webp',
        '/assets/diagrams/circular-rubber-preview.svg',
        '/assets/pdfs/eudr-natural-rubber-guide.pdf',
        '2026-12-07 09:00:00',
      ],
      [
        'HNBR & FKM Selection Guide for Sour Gas & Biofuel Environments',
        'hnbr-fkm-selection-sour-gas-biofuel',
        'rubber_technology',
        'Evaluating hydrogenated nitrile (HNBR) vs bisphenol- and peroxide-cured fluoroelastomers in H2S, amine corrosion inhibitors, and E85 ethanol.',
        'Oilfield packers and automotive fuel rails expose seals to aggressive polar additives and hydrogen sulfide. Peroxide-cured FKM offers superior resistance to methanol/ethanol blends.',
        '/assets/images/Engineers_discussing_rubber_comp…_74b18ae0.webp',
        '/assets/diagrams/viscoelastic-curve-preview.svg',
        '/assets/pdfs/hnbr-fkm-selection.pdf',
        '2026-12-08 09:00:00',
      ],
      [
        'Internal Mixer Fill Factor, Rotor Geometry & Ram Pressure Optimization',
        'internal-mixer-fill-factor-rotor-geometry',
        'compounding',
        'Balancing tangential vs intermeshing rotor shear profiles, 70%–76% fill factors, and two-stage masterbatching.',
        'Achieving uniform carbon black and silica dispersion requires maintaining a fill factor between 0.70 and 0.76 in tangential mixers.',
        '/assets/images/Heavy_rubber_mixer_in_factory_bd95af8a.webp',
        '/assets/diagrams/silica-silane-preview.svg',
        '/assets/pdfs/internal-mixer-optimization.pdf',
        '2026-12-08 12:00:00',
      ],
      [
        'DIN Abrasion & Rebound Resilience Correlation for Conveyor Covers',
        'din-abrasion-rebound-resilience-conveyor',
        'testing_characterization',
        'Interpreting ISO 4649 rotary drum volume loss (mm3) alongside Schob rebound resilience for mining and quarry belting.',
        'Conveyor belt top covers in iron-ore and granite handling require high cut-and-gouge resistance paired with low volumetric abrasion loss.',
        '/assets/images/Rubber_abrasion_testing_machine_…_1c48447f.webp',
        '/assets/diagrams/mdr-rheocurve-preview.svg',
        '/assets/pdfs/din-abrasion-testing.pdf',
        '2026-12-09 09:00:00',
      ],
      [
        'WRAS BS 6920 & NSF/ANSI 61 Potable Water Elastomer Certification',
        'wras-bs-6920-nsf-61-potable-water-elastomers',
        'compliance',
        'Controlling odor, flavor, turbidity, and microbial growth in peroxide-cured EPDM drinking water pipe gaskets.',
        'Potable water seals must pass organoleptic, cytotoxicity, and MDOD microbial growth assays under BS 6920.',
        '/assets/images/Measuring_rubber_specimen_in_lab…_0681bed2.webp',
        '/assets/diagrams/compliance-matrix-preview.svg',
        '/assets/pdfs/wras-potable-water-seals.pdf',
        '2026-12-09 10:00:00',
      ],
      [
        'Recovered Carbon Black (rCB) from End-of-Life Tire Pyrolysis',
        'recovered-carbon-black-rcb-tire-pyrolysis',
        'sustainability',
        'Evaluating ash content, milling fineness, and partial N550/N660 replacement in industrial profiles and solid tires.',
        'Air-classified recovered carbon black (rCB) from controlled tire pyrolysis delivers up to 80% lower embodied CO2 compared to virgin furnace black.',
        '/assets/images/Carbon_black_and_rubber_sample_1561429a.webp',
        '/assets/diagrams/circular-rubber-preview.svg',
        '/assets/pdfs/recovered-carbon-black.pdf',
        '2026-12-09 11:00:00',
      ],
    ];

    for (const a of articles) {
      await conn.execute(
        `INSERT INTO articles (title, slug, category, summary, content, author_or_source, is_published, preview_image_url, diagram_url, pdf_url, published_at)
         VALUES (?, ?, ?, ?, ?, 'RubberNeu Technical Editorial', TRUE, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), summary = VALUES(summary), content = VALUES(content), preview_image_url = VALUES(preview_image_url), diagram_url = VALUES(diagram_url)`,
        a
      );
    }

    // 3. Specialized Bookstore (12 Books in LKR / Rs. with ToWebP covers)
    const books = [
      ['Science and Technology of Rubber (5th Edition)', 'James E. Mark, Burak Erman, Mike Roland', 'Academic Press', 'Elsevier', '9780123945846', 'Rubber Technology', 18500.00, 14, true, true, '/assets/images/Hardcover_polymer_science_academ…_244c2442.webp', 'Comprehensive reference covering polymer physics, vulcanization chemistry, reinforcement, and mechanical testing.'],
      ['Rubber Compounding: Chemistry and Applications (2nd Edition)', 'Brendan Rodgers', 'CRC Press', 'Taylor & Francis', '9781482235494', 'Compounding', 24250.00, 8, true, true, '/assets/images/Technical_handbook_product_image_1c783408.webp', 'Practical guide to elastomer selection, carbon black and silica fillers, antidegradants, and cure systems.'],
      ['Engineering with Rubber: How to Design Rubber Components (3rd Edition)', 'Alan N. Gent', 'Hanser Publishers', 'Hanser', '9781569905081', 'Engineering Design', 15800.00, 20, true, true, '/assets/images/Engineering_textbook_product_pho…_ef9da57a.webp', 'Essential design manual for stiffness calculations, fatigue life prediction, and finite element analysis of elastomers.'],
      ['Physical Testing of Rubber (5th Edition)', 'Roger Brown', 'Springer', 'Springer Nature', '9780387282862', 'Testing & Standards', 19400.00, 0, true, false, '/assets/images/Hardcover_technical_textbook_pro…_065c3530.webp', 'Authoritative handbook on hardness, tensile, compression set, abrasion, and dynamic mechanical test methods.'],
      ['Sri Lankan Natural Rubber: Latex Processing & Dry Rubber Grades', 'Dr. L.M.K. Tillekeratne', 'Rubber Research Institute', 'RRISL', '9789558812044', 'Natural Rubber', 4200.00, 35, true, true, '/assets/images/Academic_handbook_on_studio_surface_7724bd67.webp', 'Detailed technical manual on RSS, crepe, TSR/SLR grades, centrifuged latex, and plantation quality control.'],
      ['Rubber Moulding & Extrusion: Process Troubleshooting Pocketbook', 'G. W. Becker', 'Rapra Technology', 'Smithers', '9781859574126', 'Engineering Design', 1250.00, 42, true, true, '/assets/images/Technical_textbook_product_photo…_52c15f14.webp', 'Shop-floor guide to eliminating scorch, air traps, knit lines, flash, and dimensional shrinkage in moulded parts.'],
      ['Fluoroelastomers & High-Performance Sealing Handbook', 'A. L. Moore', 'William Andrew', 'Elsevier', '9780815515203', 'Rubber Technology', 21900.00, 6, true, false, '/assets/images/Technical_handbook_product_image_7f10672a.webp', 'Deep dive into FKM, FFKM, and fluorosilicone cure chemistries, post-curing, and aerospace/chemical fluid sealing.'],
      ['Tire Compounding & Viscoelastic Performance Metrics', 'P. K. Pal', 'CRC Press', 'Taylor & Francis', '9781032118949', 'Compounding', 14600.00, 11, true, true, '/assets/images/Technical_engineering_textbook_p…_a0bd6842.webp', 'Formulation engineering for EV tires, silica-silane dispersion, rolling resistance, and tread wear durability.'],
      ['Latex Technology & Dipped Goods Manufacturing', 'D. C. Blackley', 'Chapman & Hall', 'Springer Nature', '9780412590207', 'Natural Rubber', 16900.00, 9, true, true, '/assets/images/Technical_textbook_product_photo…_53dcc24b.webp', 'Colloid chemistry of natural and synthetic latices, prevulcanization, coagulant dipping, and film properties.'],
      ['Elastomer Failure Analysis & Fractography Atlas', 'R. P. Campion', 'Rapra Technology', 'Smithers', '9781847351029', 'Testing & Standards', 11400.00, 16, true, true, '/assets/images/Technical_engineering_textbook_p…_e9b7c268.webp', 'Visual diagnostic guide to ozone cracking, rapid gas decompression, thermal reversion, and fatigue striations.'],
      ['Silicone Elastomers: Chemistry, Processing & Medical Applications', 'M. A. Brook', 'William Andrew', 'Elsevier', '9780323854115', 'Rubber Technology', 22500.00, 5, true, false, '/assets/images/Engineering_books_on_dark_desk_a6252429.webp', 'HCR and LSR platinum-addition curing, cleanroom injection moulding, and USP Class VI biocompatibility.'],
      ['Rubber-to-Metal Bonding: Surface Prep & Adhesive Systems', 'J. R. Halladay', 'Hanser Publishers', 'Hanser', '9781569908143', 'Engineering Design', 8900.00, 18, true, true, '/assets/images/Technical_engineering_books_on_desk_c0de3bcf.webp', 'Grit blasting, zinc phosphating, primer/covercoat application, and ASTM D429 peel testing for bonded mounts.'],
    ];

    for (const b of books) {
      await conn.execute(
        `INSERT INTO books (title, author, publisher, brand, isbn, category, price_lkr, stock_qty, delivery_available, collection_available, cover_url, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE price_lkr = VALUES(price_lkr), stock_qty = VALUES(stock_qty), cover_url = VALUES(cover_url)`,
        b
      );
    }

    // 4. Directory Entries (24 representative listings across all 7 sections, idempotent by section+name)
    const directoryEntries = [
      ['raw_materials', 'Natural Rubber', 'RSS-1 & SLR-20 Technically Specified Rubber', 'Lanka Natural Elastomers (Pvt) Ltd', 'Sri Lanka', JSON.stringify({ mooneyViscosity: 'ML(1+4) 100°C: 60–75', dirtContentMax: '0.02%', ashMax: '0.50%' }), 'https://example.com/lanka-elastomers', 'sales@lankaelastomers.lk', '/assets/images/Natural_rubber_sheets_on_table_9e328c4b.webp'],
      ['raw_materials', 'Carbon Black', 'N330 High Abrasion Furnace (HAF) Carbon Black', 'Ceylon Carbon & Fillers Ltd', 'India', JSON.stringify({ iodineNumber: '82 g/kg', dbpAbsorption: '102 cm3/100g', surfaceArea: '78 m2/g' }), 'https://example.com/ceylon-carbon', 'tech@ceyloncarbon.com', '/assets/images/Carbon_black_and_rubber_sample_1561429a.webp'],
      ['raw_materials', 'Accelerators', 'TBzTD & CBS Nitrosamine-Safe Primary/Secondary Accelerators', 'Indus Polymer Additives Pvt Ltd', 'India', JSON.stringify({ meltingPoint: '128°C – 134°C', assayMin: '97.0%', reachCompliant: true }), 'https://example.com/indus-additives', 'sales@indusadditives.in', '/assets/images/Rubber_vulcanization_accelerator…_381c9f0b.webp'],
      ['raw_materials', 'Synthetic Rubber', 'Keltan® 5470 EPDM (Medium ENB, High Ethylene)', 'Arlanxeo Elastomers Distribution', 'Netherlands', JSON.stringify({ mooneyViscosity: 'ML(1+4) 125°C: 55', ethyleneContent: '70 wt%', enbContent: '4.6 wt%' }), 'https://example.com/arlanxeo-epdm', 'epdm@arlanxeo-dist.eu', '/assets/images/Synthetic_rubber_materials_arranged_7841b4f4.webp'],
      ['raw_materials', 'Mineral Fillers', 'Zeosil® 1165MP High-Dispersion Precipitated Silica', 'Solvay Silica Asia-Pacific', 'Thailand', JSON.stringify({ betSurfaceArea: '160 m2/g', ctabSurfaceArea: '155 m2/g', pH: '6.5' }), 'https://example.com/solvay-silica', 'silica@solvay-apac.th', '/assets/images/Mineral_fillers_in_laboratory_di…_eb445e8e.webp'],
      ['raw_materials', 'Vulcanizing Agents', 'Crystex® HD OT20 Insoluble Polymeric Sulfur', 'Eastman Rubber Chemicals', 'Belgium', JSON.stringify({ insolubleSulfurMin: '90%', oilTreatment: '20% Naphthenic', nonBlooming: true }), 'https://example.com/eastman-crystex', 'curatives@eastman-chem.be', '/assets/images/Rubber_vulcanizing_agents_on_lab…_e6287b87.webp'],
      ['raw_materials', 'Plasticizers', 'Vivatec® 500 TDAE Low-PAH Aromatic Process Oil', 'H&R ChemPharm Asia', 'Singapore', JSON.stringify({ pcaContentMax: '< 3.0% (IP 346)', flashPoint: '248 °C', reachCompliant: true }), 'https://example.com/hr-tdae', 'oils@hr-asia.sg', '/assets/images/Rubber_processing_aids_in_labora…_286d70f8.webp'],
      ['raw_materials', 'Process Aids', 'Struktol® WB 16 Fatty Acid Soap & Ester Flow Aid', 'Schill + Seilacher GmbH', 'Germany', JSON.stringify({ dosage: '1.5 – 3.0 phr', droppingPoint: '92 °C', improvesMoldRelease: true }), 'https://example.com/struktol', 'additives@struktol.de', '/assets/images/Rubber_processing_aids_in_labora…_5e0cd535.webp'],
      ['equipment_processing', 'Internal mixers', '75L Tangential Banbury Internal Mixer', 'Pelican Rubber Machinery GmbH', 'Germany', JSON.stringify({ chamberVolume: '75 L', motorPower: '450 kW', rotorSpeed: '15–60 rpm' }), 'https://example.com/pelican-machinery', 'info@pelican-machinery.de', '/assets/images/Heavy_rubber_mixer_in_factory_bd95af8a.webp'],
      ['equipment_processing', 'Injection moulding', '300T Vertical FIFO Rubber Injection Moulding Press', 'VulkTech Machinery Co.', 'Taiwan', JSON.stringify({ clampingForce: '3000 kN', injectionVolume: '1800 cm3', platenSize: '650 x 650 mm' }), 'https://example.com/vulktech', 'machines@vulktech.tw', '/assets/images/Rubber_injection_moulding_machin…_4491cb85.webp'],
      ['equipment_processing', 'Two roll mills', '22" x 60" Heavy-Duty Open Two-Roll Mixing Mill', 'Pelican Rubber Machinery GmbH', 'Germany', JSON.stringify({ rollDimensions: '550 x 1500 mm', frictionRatio: '1 : 1.25', driveMotor: '132 kW' }), 'https://example.com/pelican-machinery', 'info@pelican-machinery.de', '/assets/images/Two-roll_rubber_mixing_mill_working_1a871d8d.webp'],
      ['equipment_processing', 'Extrusion', '90mm Cold-Feed Vacuum Rubber Extruder (16 L/D)', 'Troester Extrusion Systems', 'Germany', JSON.stringify({ screwDiameter: '90 mm', outputCapacity: 'up to 420 kg/h', vacuumDevolatilization: true }), 'https://example.com/troester', 'extrusion@troester.de', '/assets/images/Rubber_extrusion_production_line_a5d49312.webp'],
      ['equipment_processing', 'Compression', '400T Vacuum-Chamber Hydraulic Compression Moulding Press', 'REP / Tung Yu Machinery', 'Taiwan', JSON.stringify({ clampingForce: '4000 kN', platenTempMax: '240 °C', vacuumSeal: true }), 'https://example.com/tungyu', 'presses@tungyu.tw', '/assets/images/Rubber_compression_moulding_manu…_76a68f66.webp'],
      ['equipment_processing', 'Calendaring', '4-Roll Inverted-L Precision Rubber Calender Line', 'Comerio Ercole S.p.A.', 'Italy', JSON.stringify({ rollWidth: '1800 mm', thicknessTolerance: '±0.02 mm' }), 'https://example.com/comerio', 'calenders@comerio.it', '/assets/images/Rubber_calendering_machine_proce…_1458219e.webp'],
      ['equipment_testing', 'Rheology', 'MDR-3000 Moving Die Rheometer', 'Precision Elastomer Instruments', 'United Kingdom', JSON.stringify({ standards: ['ISO 6502', 'ASTM D5289'], tempRange: '100°C–220°C', oscillationAngle: '±0.5°' }), 'https://example.com/pei-testing', 'support@pei-testing.co.uk', '/assets/images/Testing_rubber_sample_in_rheometer_0d27f506.webp'],
      ['equipment_testing', 'Tensile', 'UTM-25kN Dual-Column Elastomer Tensile & Tear Tester', 'Precision Elastomer Instruments', 'United Kingdom', JSON.stringify({ standards: ['ISO 37', 'ASTM D412'], loadCell: '25 kN', extensometerTravel: '1000 mm' }), 'https://example.com/pei-testing', 'support@pei-testing.co.uk', '/assets/images/Tensile_machine_testing_rubber_s…_e5d71774.webp'],
      ['equipment_testing', 'Hardness', 'Digital Shore A & IRHD Dead-Load Hardness Tester', 'Bareiss Prüfgerätebau GmbH', 'Germany', JSON.stringify({ standards: ['ISO 48-4', 'ASTM D2240'], resolution: '0.1 Shore A / IRHD' }), 'https://example.com/bareiss', 'sales@bareiss.de', '/assets/images/Durometer_testing_rubber_specimen_988606c5.webp'],
      ['equipment_testing', 'Ozone', 'OZT-500 Controlled Ozone Aging Test Chamber', 'Precision Elastomer Instruments', 'United Kingdom', JSON.stringify({ standards: ['ISO 1431-1', 'ASTM D1149'], ozoneRange: '10 – 500 pphm', tempRange: '20°C – 70°C' }), 'https://example.com/pei-testing', 'support@pei-testing.co.uk', '/assets/images/Rubber_ozone_testing_chamber_496118c1.webp'],
      ['equipment_testing', 'Abrasion', 'Rotary Drum DIN Abrasion Resistance Tester', 'Gibitre Instruments Srl', 'Italy', JSON.stringify({ standards: ['ISO 4649', 'ASTM D5963'], drumDiameter: '150 mm', contactForce: '10 N' }), 'https://example.com/gibitre', 'info@gibitre.it', '/assets/images/Rubber_abrasion_testing_machine_…_1c48447f.webp'],
      ['equipment_testing', 'Dynamic', 'DMA-800 Dynamic Mechanical Analyzer (-150°C to +500°C)', 'TA Polymer Metrology', 'United States', JSON.stringify({ frequencyRange: '0.01 – 200 Hz', maxForce: '18 N', standards: ['ISO 4664-1', 'ASTM D5992'] }), 'https://example.com/ta-metrology', 'dma@tapolymer.us', '/assets/images/Thermal_analysis_equipment_on_bench_40ba0531.webp'],
      ['manufacturers', 'Injection moulding', 'Custom Automotive & Industrial Moulded Seals', 'Serendib Precision Mouldings', 'Sri Lanka', JSON.stringify({ pressCapacity: '150T–450T', polymers: ['EPDM', 'NBR', 'FKM', 'NR'], isoCert: 'IATF 16949' }), 'https://example.com/serendib-mouldings', 'rfq@serendibmouldings.lk', '/assets/images/Rubber_injection_molding_in_action_5fa2aa98.webp'],
      ['manufacturers', 'Extrusion', 'Continuous Microwave EPDM Automotive Weatherstrips', 'Ceylon Profile & Sealant Industries', 'Sri Lanka', JSON.stringify({ lineSpeed: 'up to 35 m/min', durometerRange: '45–85 Shore A', isoCert: 'ISO 9001:2015' }), 'https://example.com/ceylon-profiles', 'sales@ceylonprofiles.lk', '/assets/images/Rubber_extrusion_process_in_factory_71435ac7.webp'],
      ['manufacturers', 'Rubber bonding', 'Anti-Vibration Rubber-to-Metal Bonded Engine Mounts', 'Lanka VibroTech Engineering', 'Sri Lanka', JSON.stringify({ bondingSystem: 'Chemlok® 205/220', polymers: ['NR', 'NBR', 'CR'], isoCert: 'ISO 9001:2015' }), 'https://example.com/lanka-vibrotech', 'engineering@lankavibrotech.lk', '/assets/images/Rubber_bonding_in_industrial_press_c1fe552d.webp'],
      ['manufacturers', 'Compression', 'Heavy Mining Mill Liners & Wear-Resistant Slabs', 'Malacca Industrial Rubber Sdn Bhd', 'Malaysia', JSON.stringify({ platenArea: '1800 x 3200 mm', abrasionLossMax: '75 mm3 (DIN)' }), 'https://example.com/malacca-rubber', 'mining@malaccarubber.my', '/assets/images/Rubber_compression_moulding_manu…_ef1757e7.webp'],
      ['manufacturers', 'Tool making', '5-Axis CNC Precision Compression & Injection Rubber Moulds', 'Kelani Tool & Die Works', 'Sri Lanka', JSON.stringify({ steelGrades: ['P20', 'H13', 'S136'], tolerance: '±0.005 mm' }), 'https://example.com/kelani-tooling', 'tooling@kelanidie.lk', '/assets/images/CNC_machining_steel_mould_cavity_1cdcec24.webp'],
      ['compounding_services', 'Custom Mixing', 'Toll Banbury & Open-Mill Custom Compounding', 'Kandy Custom Compounds', 'Sri Lanka', JSON.stringify({ batchSize: '25 kg – 150 kg', colorMatching: true, rohsCompliant: true }), 'https://example.com/kandy-compounds', 'lab@kandycompounds.lk', '/assets/images/Industrial_mixer_mixing_rubber_c…_46c55828.webp'],
      ['compounding_services', 'Color Matching', 'Silicone (VMQ) & FKM Pantone Color-Matched Masterbatches', 'Pacific Silicone Compounds', 'Malaysia', JSON.stringify({ fdaCompliant: true, batchSize: '10 kg – 500 kg' }), 'https://example.com/pacific-silicone', 'compounds@pacificsilicone.my', '/assets/images/Rubber_compounding_in_industrial…_a98a7da2.webp'],
      ['compounding_services', 'Masterbatch', 'Pre-Dispersed Accelerator & Sulfur Polymer-Bound Masterbatches', 'Kandy Custom Compounds', 'Sri Lanka', JSON.stringify({ activeContent: '75% – 80%', dustFreeGranules: true }), 'https://example.com/kandy-compounds', 'lab@kandycompounds.lk', '/assets/images/Industrial_rubber_mixing_in_faci…_cf3ee625.webp'],
      ['compounding_services', 'Toll Banbury', 'High-Volume Carbon Black Masterbatch Toll Mixing (110L)', 'Colombo Elastomer Mixers', 'Sri Lanka', JSON.stringify({ capacityMonthly: '450 MT', mdrBatchCertIncluded: true }), 'https://example.com/colombo-mixers', 'toll@colombomixers.lk', '/assets/images/Rubber_mixer_in_factory_e8a883be.webp'],
      ['laboratories', 'Physical & Chemical Testing', 'ISO/IEC 17025 Accredited Elastomer Testing Lab', 'South Asia Polymer Testing Centre', 'Sri Lanka', JSON.stringify({ accreditation: 'ISO/IEC 17025', tests: ['Tensile', 'Ozone', 'DMA', 'FTIR', 'Compression Set'] }), 'https://example.com/sap-lab', 'testing@saplab.lk', '/assets/images/Modern_rubber_testing_laboratory…_9c6541c0.webp'],
      ['laboratories', 'ISO/IEC 17025 Accredited', 'Latex & Raw Natural Rubber Quality Certification Lab', 'RRISL Analytical & Testing Services', 'Sri Lanka', JSON.stringify({ accreditation: 'ISO/IEC 17025', tests: ['PRI', 'Po', 'Dirt Content', 'Nitrogen', 'VFA', 'MST'] }), 'https://example.com/rrisl-lab', 'testing@rrisl.lk', '/assets/images/Industrial_laboratory_arrangemen…_e26e6cdd.webp'],
      ['laboratories', 'Failure Analysis', 'Elastomer Forensic, FTIR, TGA & SEM Failure Analysis Lab', 'EuroPoly Test & Diagnostics GmbH', 'Germany', JSON.stringify({ accreditation: 'DAkkS ISO/IEC 17025', tests: ['FTIR-ATR', 'TGA', 'DSC', 'DMA', 'SEM-EDX'] }), 'https://example.com/europoly-lab', 'forensics@europoly-lab.de', '/assets/images/Rubber_research_laboratory_equip…_6590ee04.webp'],
      ['laboratories', 'Physical & Chemical Testing', 'Rail & Aerospace Fire, Smoke & Toxicity (EN 45545-2) Lab', 'EuroPoly Test & Diagnostics GmbH', 'Germany', JSON.stringify({ accreditation: 'ISO/IEC 17025', tests: ['Cone Calorimeter', 'NBS Smoke Chamber', 'FTIR Gas Toxicity', 'LOI'] }), 'https://example.com/europoly-lab', 'firelab@europoly-lab.de', '/assets/images/Rubber_testing_laboratory_machines_381b0a18.webp'],
    ];

    // Replace all old rubber products with new ToWebP product listings
    await conn.execute("DELETE FROM directory_entries WHERE section = 'products'");

    const productEntries = [
      ['products', 'O-ring', 'Precision Moulded Viton® FKM & EPDM O-Rings', 'Apex Fluid Sealing Systems', 'Singapore', JSON.stringify({ hardness: '70–90 Shore A', tempRating: '-20°C to +205°C' }), 'https://example.com/apex-sealing', 'orders@apexsealing.sg', '/assets/images/Rubber_O-rings_arranged_in_compo…_08f44d37.webp'],
      ['products', 'Hose', 'SAE 100R2AT / EN 853 2SN High-Pressure Hydraulic Hose', 'Colombo Fluid Power & Hose Ltd', 'Sri Lanka', JSON.stringify({ workingPressure: 'up to 415 bar', tubePolymer: 'Oil-resistant NBR', tempRange: '-40°C to +100°C' }), 'https://example.com/colombo-hose', 'sales@colombohose.lk', '/assets/images/Industrial_rubber_hoses_displayed_7663b244.webp'],
      ['products', 'Gasket', 'EN 1514-1 EPDM & Neoprene Flanged Pipe Gaskets', 'Apex Fluid Sealing Systems', 'Singapore', JSON.stringify({ hardness: '65 Shore A', wrasApproved: true }), 'https://example.com/apex-sealing', 'orders@apexsealing.sg', '/assets/images/Rubber_gaskets_arranged_on_surface_6165e065.webp'],
      ['products', 'Mounts', 'Cylindrical & Conical Elastomeric Vibration Mounts', 'Lanka VibroTech Engineering', 'Sri Lanka', JSON.stringify({ loadCapacity: '50 kg – 2,500 kg', naturalFrequency: '6 – 12 Hz' }), 'https://example.com/lanka-vibrotech', 'engineering@lankavibrotech.lk', '/assets/images/Vibration_isolation_rubber_mount…_72878479.webp'],
      ['products', 'Mats', 'IEC 61111 High-Voltage Electrical Insulating Rubber Mats', 'Serendib Safety Elastomers', 'Sri Lanka', JSON.stringify({ voltageClass: 'Class 2 (17,000 V) & Class 4 (36,000 V)', thickness: '6 mm – 10 mm' }), 'https://example.com/serendib-safety', 'safety@serendibelastomers.lk', '/assets/images/Industrial_rubber_mats_displayed_5504bfd4.webp'],
      ['products', 'Profiles', 'Co-Extruded EPDM Sponge & Dense Architectural Window Seals', 'Ceylon Profile & Sealant Industries', 'Sri Lanka', JSON.stringify({ uvOzoneResistant: true, tempRange: '-40°C to +125°C' }), 'https://example.com/ceylon-profiles', 'sales@ceylonprofiles.lk', '/assets/images/Extruded_rubber_profiles_on_display_3967e2b6.webp'],
      ['products', 'Bellows', 'Moulded Chloroprene (CR) & Silicone Expansion Bellows', 'Apex Fluid Sealing Systems', 'Singapore', JSON.stringify({ axialTravel: 'up to 45 mm', pressureRating: '6 bar' }), 'https://example.com/apex-sealing', 'orders@apexsealing.sg', '/assets/images/Industrial_rubber_bellows_demons…_3afd89ad.webp'],
      ['products', 'Seal', 'Industrial Hydraulic & Pneumatic Elastomer Sealing Components', 'Serendib Precision Mouldings', 'Sri Lanka', JSON.stringify({ polymers: ['NBR', 'HNBR', 'FKM'], pressureMax: '400 bar' }), 'https://example.com/serendib-mouldings', 'rfq@serendibmouldings.lk', '/assets/images/Industrial_rubber_sealing_compon…_58ac9c0e.webp'],
      ['products', 'Rubber linings', 'Chemical-Resistant Bromobutyl & Natural Rubber Tank Linings', 'Malacca Industrial Rubber Sdn Bhd', 'Malaysia', JSON.stringify({ thickness: '4 mm – 8 mm', sparkTested: '20 kV' }), 'https://example.com/malacca-rubber', 'linings@malaccarubber.my', '/assets/images/Rubber_lining_industrial_metal_tank_f73296e1.webp'],
      ['products', 'Couplings', 'Flexible Elastomeric Pipe & Shaft Couplings', 'Colombo Fluid Power & Hose Ltd', 'Sri Lanka', JSON.stringify({ torqueRating: 'up to 3,200 Nm', misalignment: '±2° angular' }), 'https://example.com/colombo-hose', 'sales@colombohose.lk', '/assets/images/Rubber_pipe_couplings_display_cffe5198.webp'],
      ['products', 'Diaphragms', 'Fabric-Reinforced Valve & Pump Elastomer Diaphragms', 'Apex Fluid Sealing Systems', 'Singapore', JSON.stringify({ reinforcement: 'Nylon / Nomex', cycleLife: '> 1,000,000 cycles' }), 'https://example.com/apex-sealing', 'orders@apexsealing.sg', '/assets/images/Rubber_diaphragms_for_valves_1211137d.webp'],
      ['products', 'Buffers', 'Heavy-Duty Crane & Dock Elastomeric Impact Buffers', 'Lanka VibroTech Engineering', 'Sri Lanka', JSON.stringify({ energyAbsorption: 'up to 45 kJ', hardness: '70 Shore A' }), 'https://example.com/lanka-vibrotech', 'engineering@lankavibrotech.lk', '/assets/images/Industrial_rubber_buffers_displayed_2196cc7f.webp'],
      ['products', 'Pads', 'Neoprene Bridge Bearing & Machinery Isolation Pads', 'Lanka VibroTech Engineering', 'Sri Lanka', JSON.stringify({ standard: 'EN 1337-3', compressionModulus: '320 MPa' }), 'https://example.com/lanka-vibrotech', 'engineering@lankavibrotech.lk', '/assets/images/Industrial_rubber_pads_displayed_c18542bf.webp'],
      ['products', 'Rubber-coated fabrics', 'Hypalon® & Silicone Coated Industrial Technical Fabrics', 'Serendib Safety Elastomers', 'Sri Lanka', JSON.stringify({ baseWeave: 'Aramid / Fiberglass', coatWeight: '450 – 900 gsm' }), 'https://example.com/serendib-safety', 'fabrics@serendibelastomers.lk', '/assets/images/Rubber-coated_industrial_fabrics…_b46a247d.webp'],
    ];

    for (const p of productEntries) {
      await conn.execute(
        `INSERT INTO directory_entries (section, sub_category, name, organization, country, specs_json, website_url, contact_email, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p
      );
    }

    for (const d of directoryEntries) {
      if (d[0] === 'products') continue;
      const [existing] = await conn.execute<mysql.RowDataPacket[]>(
        'SELECT id FROM directory_entries WHERE section = ? AND name = ? LIMIT 1',
        [d[0] ?? '', d[2] ?? '']
      );
      if (existing.length === 0) {
        await conn.execute(
          `INSERT INTO directory_entries (section, sub_category, name, organization, country, specs_json, website_url, contact_email, image_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          d
        );
      } else {
        await conn.execute(
          'UPDATE directory_entries SET image_url = ? WHERE id = ?',
          [d[8] ?? null, (existing[0] as { id: number }).id]
        );
      }
    }

    // 5. International Standards (18 standards)
    const standards = [
      ['BS_ISO', 'ISO 37:2024', 'Rubber, vulcanized or thermoplastic — Determination of tensile stress-strain properties', 'Specifies method for determining tensile strength, elongation at break, and stress at given elongation using dumbbell or ring test pieces.', 'Tensile Testing'],
      ['BS_ISO', 'ISO 48-4:2018', 'Rubber, vulcanized or thermoplastic — Determination of hardness (Shore durometer)', 'Covers Shore A, Shore D, Shore AO, and Shore AM indentation hardness measurement.', 'Hardness Testing'],
      ['BS_ISO', 'ISO 815-1:2019', 'Rubber, vulcanized or thermoplastic — Determination of compression set', 'Method for evaluating permanent deformation after constant deflection at ambient or elevated temperatures.', 'Sealing Performance'],
      ['BS_ISO', 'ISO 4649:2024', 'Rubber, vulcanized or thermoplastic — Determination of abrasion resistance using a rotating cylindrical drum device', 'Method A (non-rotating) and Method B (rotating test piece) for volumetric abrasion loss in mm3.', 'Abrasion Testing'],
      ['BS_ISO', 'ISO 6502-3:2018', 'Rubber — Measurement of vulcanization characteristics using curemeters (Rotorless)', 'Specifies Moving Die Rheometer (MDR) testing of scorch time, cure rate, and torque.', 'Rheology'],
      ['ASTM', 'ASTM D2000-18', 'Standard Classification System for Rubber Products in Automotive Applications', 'Tabulates physical property requirements by heat resistance (type) and oil swell resistance (class).', 'Material Specification'],
      ['ASTM', 'ASTM D5289-19', 'Standard Test Method for Rubber Property — Vulcanization Using Rotorless Cure Meters', 'Measures cure characteristics (ML, MH, ts2, t90) under isothermal oscillatory strain.', 'Rheology'],
      ['ASTM', 'ASTM D1149-18', 'Standard Test Methods for Rubber Deterioration — Cracking in an Ozone Controlled Environment', 'Evaluates resistance of vulcanized rubber to surface cracking under static or dynamic strain in ozone chambers.', 'Ozone & Aging'],
      ['ASTM', 'ASTM D412-16', 'Standard Test Methods for Vulcanized Rubber and Thermoplastic Elastomers — Tension', 'Determines tensile strength, modulus at 100%/300%, and ultimate elongation on dumbbell specimens.', 'Tensile Testing'],
      ['ASTM', 'ASTM D471-16a', 'Standard Test Method for Rubber Property — Effect of Liquids', 'Evaluates volume swell, mass change, and hardness shift after immersion in IRM 901/903 oils and fuels.', 'Fluid Compatibility'],
      ['MIL', 'MIL-PRF-83282', 'Hydraulic Fluid & Elastomer Compatibility Specification', 'Aerospace hydraulic system compatibility requirements for synthetic hydrocarbon-resistant elastomers.', 'Aerospace Seals'],
      ['MIL', 'MIL-DTL-25988', 'Fluorosilicone Rubber, Oil- and Fuel-Resistant Sheets, Strips, and Moulded Parts', 'US Military specification for fluorosilicone (FVMQ) aerospace seals exposed to jet fuel from -60°C to +175°C.', 'Aerospace Seals'],
      ['DTD', 'DTD 5514', 'Silicone & Fluorosilicone Elastomer Aerospace Sheet & Mouldings', 'UK Defence standard for high-temperature aerospace elastomer sheeting and moulded parts.', 'Aerospace'],
      ['AMS', 'AMS 7276', 'Fluoroelastomer (FKM) O-Rings High-Temperature Fluid Resistant', 'Aerospace Material Specification for low-compression-set FKM sealing rings.', 'Aerospace'],
      ['FIRE', 'EN 45545-2', 'Railway Applications — Fire Protection on Railway Vehicles', 'Specifies smoke toxicity, flame spread, and heat release limits (HL1–HL3) for rubber gangways, profiles, and seals.', 'Fire & Safety'],
      ['FIRE', 'UL 94 V-0', 'Tests for Flammability of Plastic & Elastomeric Materials', 'Vertical burn classification verifying self-extinguishing behavior within 10 seconds without flaming drips.', 'Fire & Safety'],
      ['OTHER', 'FDA 21 CFR 177.2600', 'Rubber Articles Intended for Repeated Use in Food Contact', 'Lists permitted elastomer ingredients and aqueous/n-hexane extraction limits.', 'Food Contact'],
      ['OTHER', 'BS 6920-1:2014', 'Suitability of Non-Metallic Products for Use in Contact with Water Intended for Human Consumption', 'UK WRAS standard covering odor, flavor, appearance, cytotoxicity, and microbial growth for potable water seals.', 'Potable Water'],
    ];

    for (const s of standards) {
      await conn.execute(
        `INSERT INTO standards (standard_body, code, title, description, related_category, official_url)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description), official_url = VALUES(official_url)`,
        [...s, s[0] === 'BS_ISO' ? 'https://www.iso.org/standards.html' : s[0] === 'ASTM' ? 'https://www.astm.org/' : null]
      );
    }

    // 6. Events & News (5 events + 5 news items with ToWebP images)
    const eventsNews = [
      ['event', 'International Rubber Conference (IRC) 2027 — Colombo', 'Global symposium covering sustainable natural rubber, smart compounding, and Industry 4.0 extrusion & moulding.', '2027-03-18', 'BMICH, Colombo, Sri Lanka', 'https://example.com/irc-2027', '/assets/images/Engineers_discussing_rubber_comp…_db6e7f02.webp'],
      ['event', 'Elastomer Testing & Rheology Workshop', 'Hands-on two-day seminar on ISO 6502 MDR interpretation, DMA viscoelasticity, and failure analysis.', '2027-05-12', 'Manchester, United Kingdom', 'https://example.com/rheology-workshop', '/assets/images/Testing_rubber_sample_in_rheometer_2f57fc20.webp'],
      ['event', 'Asia-Pacific Tire & Compounding Summit 2027', 'Technical track on EV tire tread silica dispersion, bio-resins, and low-rolling-resistance testing.', '2027-07-08', 'Marina Bay Sands, Singapore', 'https://example.com/apac-tire-summit', '/assets/images/Rubber_technology_manufacturing_…_49d29fc1.webp'],
      ['event', 'DKT / IRC International Rubber Exhibition 2027', 'Europe’s flagship elastomer machinery, raw materials, and testing instrumentation trade fair.', '2027-09-21', 'Nuremberg, Germany', 'https://example.com/dkt-2027', '/assets/images/Industrial_rubber_processing_equ…_a8bafbb9.webp'],
      ['event', 'Rubber-to-Metal Bonding & Vibration Control Symposium', 'Technical sessions on surface preparation, primer chemistry, and fatigue testing for EV powertrains.', '2027-11-04', 'Stuttgart, Germany', 'https://example.com/bonding-symposium', '/assets/images/Rubber_bonding_in_industrial_press_c88dc732.webp'],
      ['news', 'EUDR Traceability Guidelines Updated for Natural Rubber Exporters', 'New digital geolocation reporting benchmarks announced for RSS and TSR shipments entering European tire supply chains.', '2026-11-20', 'European Rubber Journal', 'https://example.com/eudr-rubber-news', '/assets/images/Harvesting_rubber_from_tree_91b9f604.webp'],
      ['news', 'Bio-Based Silica Dispersants Reduce Mixing Energy by 14%', 'Recent pilot trials demonstrate lower Mooney viscosity and improved tread wear in EV tire formulations.', '2026-12-01', 'Rubber World Magazine', 'https://example.com/bio-silica-news', '/assets/images/Sustainable_rubber_manufacturing…_d5c92553.webp'],
      ['news', 'ISO Updates ISO 37:2024 Tensile Testing Precision Benchmarks', 'Revised interlaboratory repeatability tables published for dumbbell Type 1 and Type 2 vulcanized elastomer specimens.', '2026-12-05', 'ISO TC 45 Bulletin', 'https://example.com/iso-37-update', '/assets/images/Tensile_testing_machine_testing_…_3e8c79bb.webp'],
      ['news', 'Sri Lanka Natural Rubber Value-Added Exports Grow 11% YoY', 'Solid tires, surgical gloves, and precision industrial mouldings drive export earnings across European and North American OEMs.', '2026-12-08', 'Colombo Polymer Digest', 'https://example.com/sl-rubber-exports', '/assets/images/Natural_rubber_sheets_on_table_e71c5ce5.webp'],
      ['news', 'Recovered Carbon Black (rCB) Gains ASTM D8178 Classification', 'Standardized nomenclature and ash/fineness tiers accelerate adoption of pyrolysis rCB in industrial rubber profiles.', '2026-12-09', 'Elastomer Sustainability Review', 'https://example.com/rcb-astm-classification', '/assets/images/Carbon_black_rubber_manufacturin…_9ff95f87.webp'],
    ];

    for (const e of eventsNews) {
      const [existing] = await conn.execute<mysql.RowDataPacket[]>(
        'SELECT id FROM events_and_news WHERE type = ? AND title = ? LIMIT 1',
        [e[0] ?? '', e[1] ?? '']
      );
      const fullContent = `${e[2] ?? ''}\n\nReported by ${e[4] ?? 'RubberNeu News Desk'} on ${e[3] ?? ''}. Industry technologists and procurement teams are advised to review the associated technical standards and supplier specifications on RubberNeu.`;
      if (existing.length === 0) {
        await conn.execute(
          `INSERT INTO events_and_news (type, title, summary, content, event_date, location_or_source, external_url, image_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            e[0] ?? 'news',
            e[1] ?? '',
            e[2] ?? '',
            fullContent,
            e[3] ?? '2026-12-18',
            e[4] ?? 'RubberNeu',
            e[5] ?? null,
            e[6] ?? null,
          ]
        );
      } else {
        await conn.execute(
          'UPDATE events_and_news SET image_url = ?, content = COALESCE(content, ?) WHERE id = ?',
          [e[6] ?? null, fullContent, (existing[0] as { id: number }).id]
        );
      }
    }

    // 7. Sample Inquiries (when empty)
    const [existingInq] = await conn.query<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM inquiries');
    if ((existingInq[0]?.cnt ?? 0) === 0) {
      await conn.execute(
        `INSERT INTO inquiries (inquiry_type, name, email, organization, subject, message, status)
         VALUES (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?)`,
        [
          'laboratory', 'Anushka Fernando', 'qa@serendibmouldings.lk', 'Serendib Precision Mouldings',
          'ISO 1431-1 Ozone Chamber Testing Quote (EPDM 70 Shore A)',
          'Requesting turnaround time and pricing for 50 pphm static ozone exposure testing on peroxide-cured EPDM strips.',
          'new',
          'technical_support', 'Mahesh Bandara', 'compounding@lankaseals.lk', 'Lanka Seals Ltd',
          'Scorch safety (ts2) drop in Banbury 2nd-stage NR/SBR batch',
          'Observing ts2 drop from 3.4 min to 1.9 min at 160°C after switching N330 carbon black lot.',
          'in_review',
        ]
      );
    }

    console.log('Seed completed successfully (15 articles, 12 books, 40 directory entries, 18 standards, 10 events/news).');
  } finally {
    conn.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
