import { Language } from '../types';

export const translations: Record<Language, Record<string, string>> = {
  en: {
    appName: "Farm2Fresh",
    tagline: "Smart Food Safety & Traceability",
    subTagline: "Solar Cold-Chain & AI Traceability Platform",
    
    // Roles
    roleFarmer: "Farmer / FPO",
    roleStorageManager: "Storage Manager",
    roleTransporter: "Transporter",
    roleRegulator: "Regulator / Officer",
    roleConsumer: "Consumer",
    roleSelectTitle: "Select Your Access Role",
    
    // Navigation
    navDashboard: "Dashboard",
    navBatches: "Batches",
    navScanQR: "Scan QR",
    navStorage: "Cold Rooms",
    navAIAdvisor: "AI Spoilage",
    navSolar: "Solar Power",
    navAlerts: "Alerts",
    navVerify: "Verify Produce",
    navReports: "Reports",
    
    // Status
    statusSafe: "SAFE",
    statusWarning: "WARNING",
    statusCritical: "CRITICAL",
    
    // Metrics
    safetyScore: "Safety Score",
    spoilageRisk: "Spoilage Risk",
    activeBatches: "Active Batches",
    safeBatches: "Safe Batches",
    atRiskBatches: "At-Risk Batches",
    criticalBatches: "Critical Batches",
    storageTemp: "Storage Temp",
    humidity: "Humidity",
    solarBattery: "Solar Battery",
    backupTime: "Backup Time",
    hours: "hrs",
    
    // Traceability
    journeyTimeline: "Farm-to-Consumer Journey",
    farmStage: "Farm Harvest",
    collectionStage: "Collection Center",
    storageStage: "Solar Cold Storage",
    transportStage: "Reefer Transport",
    distributorStage: "Distributor Hub",
    retailerStage: "Smart Retailer",
    consumerStage: "Consumer Verification",
    
    // Questions answered instantly
    instantQ1: "Is this produce currently safe?",
    instantQ2: "Where has this batch been?",
    
    // Buttons & Actions
    addNewBatch: "Add New Batch",
    scanCode: "Scan QR Code",
    viewJourney: "View Journey",
    aiPredict: "Run AI Spoilage Analysis",
    syncOffline: "Sync Offline Data",
    offlineMode: "Offline Mode",
    online: "Online",
    offline: "Offline",
    simulateEvents: "Demo Simulation",
    powerFailure: "Simulate Power Outage",
    tempSpike: "Simulate Temp Breach",
    doorAlert: "Simulate Door Open",
    restoreNormal: "Restore Normal State",
    
    // Produce
    produceName: "Produce",
    harvestDate: "Harvest Date",
    farmer: "Farmer",
    fpo: "Farmer Producer Org (FPO)",
    location: "Location",
    quantity: "Quantity",
    safeRange: "Safe Temp Range",
    
    // Consumer
    authenticProduct: "100% Authentic & Cold-Chain Certified",
    verifiedFresh: "Verified Fresh Produce",
    tamperProof: "Tamper-Proof Traceability Ledger",
    carbonSaved: "Solar Clean Cooling (0.00 Grid Carbon)",
    
    // Truth Verification & Disaster Resilience
    navTruthCheck: "Truth Guard",
    navDisasterRecovery: "Data Integrity",
    truthGuardTitle: "SatyaTrace Truth & Fact-Check Guard",
    truthGuardSubtitle: "Cryptographic Evidence Engine to Debunk WhatsApp Rumors & Fake Complaints",
    searchRumorPlaceholder: "Paste viral forward, claim, or search batch/scheme (e.g. Kusum subsidy, toxic grapes, FD1024)...",
    verifyClaimBtn: "Verify Truth & Evidence",
    whatsappShareCard: "Share Truth Card to WhatsApp",
    forensicsSmearTitle: "Coordinated Attack & Smear Forensics",
    runSmearAuditBtn: "Run Astroturfing Forensics Audit",
    dataIntegrityStatus: "Ledger Data Integrity",
    selfHealBtn: "Auto-Heal & Reconstruct Data",
    simulateDisasterBtn: "Simulate Data Disaster & Recovery",
    disasterConsoleTitle: "Disaster Recovery & Self-Healing Console",
    disasterConsoleSubtitle: "Multi-tier replay from append-only delta journal & cryptographic snapshots",
    inFlightActionsRecovered: "In-Flight Transactions Reconciled",
    allCaughtUp: "All cold storage systems within optimal thresholds.",
  },
  
  hi: {
    appName: "फार्म2फ्रेश",
    tagline: "स्मार्ट खाद्य सुरक्षा और ट्रेसेबिलिटी",
    subTagline: "सौर कोल्ड-चेन एवं एआई ट्रेसेबिलिटी प्लेटफॉर्म",
    
    // Roles
    roleFarmer: "किसान / एफपीओ",
    roleStorageManager: "कोल्ड स्टोरेज प्रबंधक",
    roleTransporter: "परिवहनकर्ता (ट्रांसपोर्टर)",
    roleRegulator: "खाद्य सुरक्षा अधिकारी",
    roleConsumer: "उपभोक्ता (ग्राहक)",
    roleSelectTitle: "अपनी भूमिका चुनें",
    
    // Navigation
    navDashboard: "डैशबोर्ड",
    navBatches: "फसल बैच",
    navScanQR: "QR स्कैन",
    navStorage: "कोल्ड स्टोरेज",
    navAIAdvisor: "एआई खराबी जांच",
    navSolar: "सौर ऊर्जा",
    navAlerts: "अलर्ट्स",
    navVerify: "उत्पाद जांच",
    navReports: "रिपोर्ट्स",
    navTruthCheck: "सत्य जांच (Truth Guard)",
    navDisasterRecovery: "डेटा सुरक्षा व रिकवरी",
    truthGuardTitle: "सत्यट्रेस (SatyaTrace) अफवाह निवारण केंद्र",
    truthGuardSubtitle: "व्हाट्सएप अफवाहों, फर्जी शिकायतों एवं योजनाओं की क्रिप्टोग्राफिक सत्य जांच",
    searchRumorPlaceholder: "व्हाट्सएप संदेश, दावा या बैच कोड पेस्ट करें (जैसे कुसुम सब्सिडी, अंगूर विषाक्तता)...",
    verifyClaimBtn: "सत्य व प्रमाण जांचें",
    whatsappShareCard: "व्हाट्सएप पर सत्य कार्ड भेजें",
    forensicsSmearTitle: "झूठी शिकायतों और बदनामी का फॉरेंसिक विश्लेषण",
    runSmearAuditBtn: "फर्जी समीक्षा जांच चलाएं",
    dataIntegrityStatus: "डेटा सत्यनिष्ठा व सुरक्षा",
    selfHealBtn: "स्वतः डेटा पुनर्निर्माण (Self-Heal)",
    simulateDisasterBtn: "डेटा क्रैश सिम्युलेट व रिकवर करें",
    disasterConsoleTitle: "आपदा रिकवरी एवं स्वतः-मरम्मत कंसोल",
    disasterConsoleSubtitle: "डेल्टा जर्नल और क्रिप्टोग्राफिक स्नैपशॉट से शून्य-डेटा हानि बहाली",
    inFlightActionsRecovered: "सक्रिय लेनदेन पुनर्प्राप्त",

    
    // Status
    statusSafe: "सुरक्षित (SAFE)",
    statusWarning: "चेतावनी (WARNING)",
    statusCritical: "गंभीर (CRITICAL)",
    
    // Metrics
    safetyScore: "सुरक्षा स्कोर",
    spoilageRisk: "खराब होने का जोखिम",
    activeBatches: "कुल सक्रिय बैच",
    safeBatches: "सुरक्षित बैच",
    atRiskBatches: "जोखिम में बैच",
    criticalBatches: "गंभीर बैच",
    storageTemp: "स्टोरेज तापमान",
    humidity: "नमी (ह्यूमिडिटी)",
    solarBattery: "सोलर बैटरी",
    backupTime: "बैकअप समय",
    hours: "घंटे",
    
    // Traceability
    journeyTimeline: "खेत से उपभोक्ता तक का सफर",
    farmStage: "खेत से कटाई",
    collectionStage: "संग्रहण केंद्र (कलेक्शन)",
    storageStage: "सौर कोल्ड स्टोरेज",
    transportStage: "रेफ्रिजरेटेड वाहन",
    distributorStage: "वितरण केंद्र (डिस्ट्रीब्यूटर)",
    retailerStage: "स्मार्ट खुदरा विक्रेता",
    consumerStage: "उपभोक्ता सत्यापन",
    
    // Questions
    instantQ1: "क्या यह उपज वर्तमान में सुरक्षित है?",
    instantQ2: "यह उपज कहाँ-कहाँ से होकर आई है?",
    
    // Actions
    addNewBatch: "नया बैच जोड़ें",
    scanCode: "QR कोड स्कैन करें",
    viewJourney: "सफर देखें",
    aiPredict: "एआई खराबी विश्लेषण करें",
    syncOffline: "ऑफ़लाइन डेटा सिंक करें",
    offlineMode: "ऑफ़लाइन मोड",
    online: "ऑनलाइन",
    offline: "ऑफ़लाइन",
    simulateEvents: "डेमो सिमुलेशन",
    powerFailure: "बिजली कटौती सिमुलेट करें",
    tempSpike: "तापमान वृद्धि सिमुलेट करें",
    doorAlert: "खुला दरवाजा अलर्ट",
    restoreNormal: "सामान्य स्थिति बहाल करें",
    
    // Produce
    produceName: "फसल / उपज",
    harvestDate: "कटाई की तारीख",
    farmer: "किसान का नाम",
    fpo: "किसान उत्पादक संगठन (FPO)",
    location: "स्थान",
    quantity: "मात्रा (किलो)",
    safeRange: "सुरक्षित तापमान सीमा",
    
    // Consumer
    authenticProduct: "100% प्रामाणिक और कोल्ड-चेन प्रमाणित",
    verifiedFresh: "सत्यापित ताजा उपज",
    tamperProof: "छेड़छाड़-मुक्त डिजिटल लेज़र",
    carbonSaved: "सौर ऊर्जा द्वारा स्वच्छ शीतलन",
    
    recentAlerts: "हालिया अलर्ट और निदान",
    recommendation: "एआई सुझाव",
    allCaughtUp: "सभी कोल्ड स्टोरेज सिस्टम अनुकूल तापमान में हैं।",
  },
  
  mr: {
    appName: "फार्म2फ्रेश",
    tagline: "स्मार्ट अन्न सुरक्षा आणि ट्रेसिबिलिटी",
    subTagline: "सौर कोल्ड-चेन व एआय ट्रेसिबिलिटी प्लॅटफॉर्म",
    
    // Roles
    roleFarmer: "शेतकरी / एफपीओ",
    roleStorageManager: "कोल्ड स्टोरेज व्यवस्थापक",
    roleTransporter: "वाहतूकदार (ट्रान्सपोर्टर)",
    roleRegulator: "अन्न सुरक्षा अधिकारी",
    roleConsumer: "ग्राहक (कंझ्युमर)",
    roleSelectTitle: "आपली भूमिका निवडा",
    
    // Navigation
    navDashboard: "डॅशबोर्ड",
    navBatches: "पीक बॅचेस",
    navScanQR: "QR स्कॅन",
    navStorage: "कोल्ड स्टोरेज",
    navAIAdvisor: "एआय नाश अंदाज",
    navSolar: "सौर ऊर्जा",
    navAlerts: "अलर्ट्स",
    navVerify: "उत्पादन पडताळणी",
    navReports: "अहवाल",
    navTruthCheck: "सत्य पडताळणी (Truth Guard)",
    navDisasterRecovery: "डेटा सुरक्षा व रिकव्हरी",
    truthGuardTitle: "सत्यट्रेस (SatyaTrace) सत्य पडताळणी केंद्र",
    truthGuardSubtitle: "व्हाट्सअ‍ॅप अफवा व बनावट तक्रारी खोडून काढणारे डिजिटल प्रमाण इंजिन",
    searchRumorPlaceholder: "व्हाट्सअ‍ॅप संदेश, दावा किंवा बॅच कोड शोधा (उदा. कुसुम अनुदान, नाशिक द्राक्षे)...",
    verifyClaimBtn: "सत्य व पुरावे तपासा",
    whatsappShareCard: "व्हाट्सअ‍ॅपवर सत्य कार्ड शेअर करा",
    forensicsSmearTitle: "बनावट तक्रारी व बदनामीचे फॉरेन्सिक विश्लेषण",
    runSmearAuditBtn: "बनावट पुनरावलोकन ऑडिट सुरू करा",
    dataIntegrityStatus: "डेटा सत्यनिष्ठा व लेजर आरोग्य",
    selfHealBtn: "डेटा स्वयं-दुरुस्ती (Self-Heal)",
    simulateDisasterBtn: "डेटा क्रॅश सिम्युलेट व पूर्ववत करा",
    disasterConsoleTitle: "आपत्ती पुनर्प्राप्ती व स्वयं-दुरुस्ती कन्सोल",
    disasterConsoleSubtitle: "डेल्टा जर्नल आणि स्नॅपशॉटद्वारे शून्य-डेटा हानीसह पुनर्प्राप्ती",
    inFlightActionsRecovered: "प्रक्रियेतील व्यवहार पूर्ववत झाले",

    
    // Status
    statusSafe: "सुरक्षित (SAFE)",
    statusWarning: "धोका (WARNING)",
    statusCritical: "गंभीर (CRITICAL)",
    
    // Metrics
    safetyScore: "सुरक्षा स्कोअर",
    spoilageRisk: "खराब होण्याचा धोका",
    activeBatches: "एकूण सक्रिय बॅचेस",
    safeBatches: "सुरक्षित बॅचेस",
    atRiskBatches: "धोक्यात असलेल्या बॅचेस",
    criticalBatches: "गंभीर बॅचेस",
    storageTemp: "स्टोरेज तापमान",
    humidity: "आर्द्रता (ह्युमिडिटी)",
    solarBattery: "सोलर बॅटरी",
    backupTime: "बॅकअप वेळ",
    hours: "तास",
    
    // Traceability
    journeyTimeline: "शेतातून थेट ग्राहकांपर्यंतचा प्रवास",
    farmStage: "शेतातील काढणी",
    collectionStage: "संकलन केंद्र (कलेक्शन)",
    storageStage: "सौर कोल्ड स्टोरेज",
    transportStage: "शीतकरण वाहन",
    distributorStage: "वितरक केंद्र",
    retailerStage: "स्मार्ट किरकोळ विक्रेता",
    consumerStage: "ग्राहक पडताळणी",
    
    // Questions
    instantQ1: "हे पीक सध्या सुरक्षित तापमानात साठवले आहे का?",
    instantQ2: "ही बॅच कुठून आणि कशी प्रवास करून आली?",
    
    // Actions
    addNewBatch: "नवीन बॅच जोडा",
    scanCode: "QR कोड स्कॅन करा",
    viewJourney: "प्रवास पहा",
    aiPredict: "एआय नाश अंदाज तपासा",
    syncOffline: "ऑफलाइन डेटा सिंक करा",
    offlineMode: "ऑफलाइन मोड",
    online: "ऑनलाइन",
    offline: "ऑफलाइन",
    simulateEvents: "डेमो सिम्युलेशन",
    powerFailure: "वीज खंडित सिम्युलेट करा",
    tempSpike: "तापमान वाढ सिम्युलेट करा",
    doorAlert: "उघडा दरवाजा अलर्ट",
    restoreNormal: "सामान्य स्थिती पुनर्संचयित करा",
    
    // Produce
    produceName: "पीक / शेतीमाल",
    harvestDate: "काढणीची तारीख",
    farmer: "शेतकऱ्याचे नाव",
    fpo: "शेतकरी उत्पादक कंपनी (FPO)",
    location: "स्थान",
    quantity: "प्रमाण (किलो)",
    safeRange: "सुरक्षित तापमान मर्यादा",
    
    // Consumer
    authenticProduct: "100% अस्सल आणि कोल्ड-चेन प्रमाणित",
    verifiedFresh: "सत्यापित ताजी कृषी उत्पादने",
    tamperProof: "डिजिटल सुरक्षित लेजर",
    carbonSaved: "सौर ऊर्जेवर चालणारे हरित शीतगृह",
    
    recentAlerts: "अलिकडील सूचना व निदान",
    recommendation: "एआय सल्ला",
    allCaughtUp: "सर्व कोल्ड स्टोरेज सिस्टम उत्तम स्थितीत कार्यरत आहेत.",
  }
};
