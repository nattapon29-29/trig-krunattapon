// firebase-handler.js
// ระบบจัดการการเชื่อมต่อ Firebase Firestore และจัดเก็บประวัติผลการเรียนของนักเรียน

class FirebaseHandler {
  constructor() {
    this.db = null;
    this.app = null;
    this.isConfigured = false;
    this.init();
  }

  // เริ่มต้นตั้งค่า Firebase ดึงคีย์จาก localStorage หรือใช้ค่าเริ่มต้น
  init() {
    const bundledConfig = this.getBundledConfig();
    if (bundledConfig) {
      this.initializeFirebase(bundledConfig);
      return;
    }

    const savedConfig = localStorage.getItem('trig_tutor_firebase_config');
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        if (config.apiKey && config.projectId) {
          this.initializeFirebase(config);
          return;
        }
      } catch (e) {
        console.error("เกิดข้อผิดพลาดในการโหลดการตั้งค่า Firebase จาก localStorage:", e);
      }
    }
    // หากไม่มีการตั้งค่า ระบบจะทำงานในโหมด Local Fallback
    console.log("เริ่มต้นในโหมด Local Storage Fallback (ยังไม่ได้ตั้งค่า Firebase)");
  }

  getBundledConfig() {
    const config = window.TRIG_TUTOR_FIREBASE_CONFIG;
    if (config && config.apiKey && config.projectId) {
      return config;
    }
    return null;
  }

  getCurrentConfig() {
    const bundledConfig = this.getBundledConfig();
    if (bundledConfig) {
      return {
        ...bundledConfig,
        source: 'bundled'
      };
    }

    try {
      const savedConfig = JSON.parse(localStorage.getItem('trig_tutor_firebase_config') || '{}');
      return {
        ...savedConfig,
        source: savedConfig.apiKey && savedConfig.projectId ? 'local' : 'none'
      };
    } catch (e) {
      return { source: 'none' };
    }
  }

  // ทำการเชื่อมต่อเข้ากับ Firebase SDK
  initializeFirebase(config) {
    try {
      // ตรวจสอบว่าเคยโหลด app หรือยังเพื่อความปลอดภัย
      if (typeof firebase !== 'undefined') {
        // หากมี App เดิมอยู่ให้ยกเลิกก่อน
        if (firebase.apps.length > 0) {
          firebase.app().delete();
        }
        
        this.app = firebase.initializeApp(config);
        this.db = firebase.firestore();
        this.isConfigured = true;
        console.log("เชื่อมต่อ Firebase Firestore สำเร็จเรียบร้อยแล้ว!");
      } else {
        console.warn("ไม่พบ Firebase SDK ไลบรารีในเครือข่าย กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต");
      }
    } catch (e) {
      console.error("เกิดข้อผิดพลาดระหว่างการเชื่อมต่อ Firebase:", e);
      this.isConfigured = false;
    }
  }

  // เซฟข้อมูลการตั้งค่า Firebase ลงเครื่องและพยายามเชื่อมต่อใหม่
  saveConfig(config) {
    if (config && config.apiKey && config.projectId) {
      localStorage.setItem('trig_tutor_firebase_config', JSON.stringify(config));
      this.initializeFirebase(config);
      return true;
    }
    return false;
  }

  // ล้างค่า Firebase ในเครื่อง
  clearConfig() {
    localStorage.removeItem('trig_tutor_firebase_config');
    this.db = null;
    this.app = null;
    this.isConfigured = false;
    console.log("ล้างค่าการตั้งค่า Firebase เรียบร้อยแล้ว (กลับสู่โหมด Local)");
  }

  // บันทึกคะแนนและแบบประเมินความพึงพอใจของนักเรียน
  async saveStudentResult(resultData) {
    const dataToSave = {
      ...resultData,
      timestamp: this.isConfigured ? firebase.firestore.FieldValue.serverTimestamp() : new Date().toISOString()
    };

    if (this.isConfigured && this.db) {
      try {
        const docRef = await this.db.collection('trig_quiz_results').add(dataToSave);
        console.log("บันทึกข้อมูลเข้าสู่ Firebase Firestore สำเร็จแล้ว ไอดีเอกสาร:", docRef.id);
        return { success: true, id: docRef.id, source: 'firebase' };
      } catch (error) {
        console.error("การเขียนข้อมูลลงคลาวด์ล้มเหลว กำลังบันทึกข้อมูลสำรองลงเครื่อง:", error);
        return this.saveToLocalFallback(dataToSave);
      }
    } else {
      return this.saveToLocalFallback(dataToSave);
    }
  }

  // ระบบสำรอง: เซฟคะแนนลงใน LocalStorage ของเบราว์เซอร์เครื่องนักเรียน
  saveToLocalFallback(data) {
    try {
      const localResults = localStorage.getItem('trig_tutor_local_results') || '[]';
      const resultsArray = JSON.parse(localResults);
      
      // เพิ่ม ID เสมือน
      const localData = {
        ...data,
        id: 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      };
      
      resultsArray.push(localData);
      localStorage.setItem('trig_tutor_local_results', JSON.stringify(resultsArray));
      console.log("บันทึกข้อมูลจำลองลง Local Storage สำเร็จแล้ว (Fallback)");
      return { success: true, id: localData.id, source: 'local' };
    } catch (e) {
      console.error("ไม่สามารถบันทึกข้อมูลลงเครื่องได้:", e);
      return { success: false, error: e.message };
    }
  }

  // ดึงข้อมูลผลสอบและแบบประเมินของนักเรียนทุกคนเพื่อมาแสดงบนแผงควบคุมคุณครู
  async fetchAllStudentResults() {
    if (this.isConfigured && this.db) {
      try {
        const querySnapshot = await this.db.collection('trig_quiz_results')
          .orderBy('timestamp', 'desc')
          .get();
          
        const results = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          // แปลง Firebase Timestamp เป็น JavaScript Date Object หรือ ISO String
          let formattedDate = '-';
          if (data.timestamp) {
            const date = data.timestamp.toDate ? data.timestamp.toDate() : new Date(data.timestamp);
            formattedDate = date.toLocaleString('th-TH');
          }
          
          results.push({
            id: doc.id,
            ...data,
            formattedDate
          });
        });
        return results;
      } catch (error) {
        console.error("การโหลดข้อมูลจาก Firebase ล้มเหลว กำลังดึงข้อมูลจากเครื่องสำรอง:", error);
        return this.fetchLocalResults();
      }
    } else {
      return this.fetchLocalResults();
    }
  }

  // ดึงคะแนนสำรองที่ถูกจัดเก็บใน LocalStorage ออกมาแสดงผล
  fetchLocalResults() {
    try {
      const localResults = localStorage.getItem('trig_tutor_local_results') || '[]';
      const resultsArray = JSON.parse(localResults);
      
      // ย้อนกลับลำดับเพื่อให้รายการล่าสุดขึ้นก่อน
      return resultsArray.map(item => {
        let dateString = '-';
        if (item.timestamp) {
          const date = new Date(item.timestamp);
          dateString = isNaN(date.getTime()) ? item.timestamp : date.toLocaleString('th-TH');
        }
        return {
          ...item,
          formattedDate: dateString
        };
      }).reverse();
    } catch (e) {
      console.error("เกิดข้อผิดพลาดในการดึงข้อมูลจากเครื่องสำรอง:", e);
      return [];
    }
  }
}

// สร้าง Instance และติดตั้งบนขอบเขตส่วนกลาง (Global Scope)
window.firebaseHandler = new FirebaseHandler();
