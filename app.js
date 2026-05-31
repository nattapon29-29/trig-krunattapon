// app.js
// ตัวประสานงานหลักและตัวนำทาง Single Page Application (App Orchestrator)

class TrigonometryTutorApp {
  constructor() {
    this.activeTopicId = 1; // เริ่มต้นที่หัวข้อที่ 1
    this.progress = {}; // โครงสร้างเก็บประวัติความก้าวหน้า
    
    this.unitCircleVisualizer = null;
    this.graphExplorer = null;
    this.quizEngine = null;

    this.init();
  }

  // เริ่มต้นกระบวนการรันแอป
  init() {
    this.loadProgress();
    this.renderSidebarMenu();
    this.switchTopic(1); // แสดงหัวข้อที่ 1 เป็นหลักแรก
    this.bindGlobalEvents();
    this.initTeacherDashboard();
  }

  // โหลดบันทึกความคืบหน้าจาก LocalStorage
  loadProgress() {
    const saved = localStorage.getItem('trig_tutor_topic_progress');
    if (saved) {
      try {
        this.progress = JSON.parse(saved);
      } catch (e) {
        console.error("เกิดข้อผิดพลาดในการโหลดประวัติความก้าวหน้า:", e);
        this.progress = {};
      }
    }
    
    // ตั้งค่าเริ่มต้นความก้าวหน้าให้กับทั้ง 12 หัวข้อ
    for (let i = 1; i <= 12; i++) {
      if (!this.progress[i]) {
        this.progress[i] = {
          status: 'not_started', // 'not_started', 'in_progress', 'completed'
          score: 0,
          maxScore: i === 12 ? 30 : 3 // ข้อสอบมี 30 ข้อ ทั่วไปมี 3 ข้อ
        };
      }
    }
  }

  // บันทึกความคืบหน้าลง LocalStorage และรีเฟรช Sidebar
  saveTopicProgress(topicId, isCompleted, score = 0, maxScore = 3) {
    this.progress[topicId] = {
      status: isCompleted ? 'completed' : 'in_progress',
      score: score,
      maxScore: maxScore
    };
    localStorage.setItem('trig_tutor_topic_progress', JSON.stringify(this.progress));
    this.renderSidebarMenu();
  }

  // วาดเมนูหัวข้อ 1-12 ใน Sidebar
  renderSidebarMenu() {
    const menuList = document.getElementById('sidebar-menu-list');
    if (!menuList) return;
    
    menuList.innerHTML = "";

    // 11 หัวข้อเรียนปกติ
    window.trigonometryLessonData.forEach(topic => {
      const prog = this.progress[topic.id];
      const isAct = this.activeTopicId === topic.id;
      
      let statusIcon = '<i class="far fa-circle status-not-started"></i>';
      if (prog.status === 'in_progress') {
        statusIcon = '<i class="fas fa-spinner fa-spin status-in-progress"></i>';
      } else if (prog.status === 'completed') {
        statusIcon = `<i class="fas fa-check-circle status-completed"></i>`;
      }

      const scoreText = prog.status === 'completed' ? ` (${prog.score}/${prog.maxScore} คะแนน)` : '';

      menuList.innerHTML += `
        <button class="menu-item ${isAct ? 'active' : ''}" data-topic-id="${topic.id}">
          <div class="menu-item-info">
            <span class="menu-item-title">${topic.title}</span>
            <span class="menu-item-desc">เรียนแล้ว ${prog.status === 'completed' ? 'เสร็จสิ้น' : 'ยังไม่จบ'}${scoreText}</span>
          </div>
          <span class="progress-indicator">${statusIcon}</span>
        </button>
      `;
    });

    // เพิ่มหัวข้อที่ 12: แบบทดสอบหลังเรียนพิเศษ
    const quizProg = this.progress[12];
    const isQuizAct = this.activeTopicId === 12;
    let quizIcon = '<i class="far fa-clipboard status-not-started"></i>';
    if (quizProg.status === 'completed') {
      quizIcon = '<i class="fas fa-award status-completed"></i>';
    }

    const quizScoreText = quizProg.status === 'completed' ? ` (${quizProg.score}/${quizProg.maxScore} คะแนน)` : '';

    menuList.innerHTML += `
      <button class="menu-item ${isQuizAct ? 'active' : ''}" data-topic-id="12" style="border-top: 1px solid var(--border-glass); margin-top: 12px; background: rgba(255,200,55,0.02)">
        <div class="menu-item-info">
          <span class="menu-item-title" style="color: var(--warning)"><i class="fas fa-star"></i> หัวข้อที่ 12: แบบทดสอบหลังเรียน</span>
          <span class="menu-item-desc" style="color: var(--text-soft)">แบบประเมินผล 30 ข้อ${quizScoreText}</span>
        </div>
        <span class="progress-indicator">${quizIcon}</span>
      </button>
    `;

    // ผูกเหตุการณ์คลิกเลือกหัวข้อในเมนู
    const menuItems = menuList.querySelectorAll('.menu-item');
    menuItems.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.currentTarget.getAttribute('data-topic-id'));
        this.switchTopic(id);
      });
    });
  }

  // เปลี่ยนหน้าหัวข้อเรียน (Router Controller)
  switchTopic(topicId) {
    this.activeTopicId = topicId;
    this.renderSidebarMenu();

    // ดึง Layout ซ่อน/แสดงหน้าจอสอบหรือหน้าจอเรียนตามประเภทหัวข้อ
    const learnView = document.getElementById('student-learning-view');
    const quizView = document.getElementById('student-quiz-view');
    const teacherView = document.getElementById('teacher-dashboard-view');
    
    // รีเซ็ตการกดเปิดปุ่มแผงควบคุมคุณครู
    document.getElementById('btn-teacher-dashboard-toggle').classList.remove('active');

    if (topicId === 12) {
      // หน้าจอทำข้อสอบ
      learnView.classList.add('hidden');
      teacherView.classList.add('hidden');
      quizView.classList.remove('hidden');
      this.initQuizEngine();
    } else {
      // หน้าจอเรียนปกติ
      quizView.classList.add('hidden');
      teacherView.classList.add('hidden');
      learnView.classList.remove('hidden');
      
      this.renderLessonContent(topicId);
    }
  }

  // เรนเดอร์คำอธิบายเนื้อหา แบบฝึกหัด และ Canvas ของหัวข้อปกติ 1-11
  renderLessonContent(topicId) {
    const topicData = window.trigonometryLessonData.find(t => t.id === topicId);
    if (!topicData) return;

    // อัปเดตข้อมูลหัวเรื่อง
    document.getElementById('lbl-active-topic-title').innerText = topicData.title;
    document.getElementById('lbl-active-topic-tagline').innerText = topicData.tagline;

    // อัปเดตสถานะวิกฤตเป็น "กำลังเรียน" (In progress) ในเครื่องถ้าระบบยังไม่เสร็จสมบูรณ์
    if (this.progress[topicId].status !== 'completed') {
      this.saveTopicProgress(topicId, false);
    }

    // 1. เรนเดอร์กล่องทฤษฎีแบบ Accordion
    this.renderTheoryAccordion(topicData.content);

    // 2. ควบคุมวิดเจ็ตจำลองคณิตศาสตร์ Canvas อัตโนมัติ
    const circleContainer = document.getElementById('widget-unit-circle-container');
    const graphContainer = document.getElementById('widget-graph-explorer-container');
    
    circleContainer.classList.add('hidden');
    graphContainer.classList.add('hidden');

    if (topicData.interactiveWidget === 'unit-circle') {
      circleContainer.classList.remove('hidden');
      this.initUnitCircleWidget();
    } else if (topicData.interactiveWidget === 'graph-explorer') {
      graphContainer.classList.remove('hidden');
      this.initGraphExplorerWidget();
    }

    // 3. เรนเดอร์แบบฝึกหัด 3 ข้อทบทวน
    this.renderExercises(topicData.exercises, topicId);

    // 4. ติดตั้งกล่องโต้ตอบคุณครู AI ประจำหัวข้อ
    this.initAITutorChatForTopic(topicId);
  }

  // แปลงเนื้อหา Markdown หยาบๆ ให้เป็นกล่อง Accordion สวยงาม
  renderTheoryAccordion(contentMarkdown) {
    const mountPoint = document.getElementById('theory-accordion-mount');
    if (!mountPoint) return;
    
    mountPoint.innerHTML = "";

    // หักแบ่งข้อความแยกตามหัวข้อย่อยเพื่อแยกการวาดกล่อง
    const sections = contentMarkdown.split('### ').filter(s => s.trim() !== "");
    
    sections.forEach((sec, idx) => {
      const lines = sec.split('\n');
      const headerTitle = lines[0].trim();
      const bodyContentRaw = lines.slice(1).join('\n');
      
      // แปลง Markdown แจ้งเตือนสไตล์ Github เป็นสไตล์ CSS บล็อกเรืองแสง
      let bodyContentHtml = bodyContentRaw
        .replace(/> \[!NOTE\]\s*\n([\s\S]*?)(?=\n[^>]|$)/g, '<div class="alert-note">$1</div>')
        .replace(/> \[!TIP\]\s*\n([\s\S]*?)(?=\n[^>]|$)/g, '<div class="alert-tip">$1</div>')
        .replace(/> \[!IMPORTANT\]\s*\n([\s\S]*?)(?=\n[^>]|$)/g, '<div class="alert-important">$1</div>')
        .replace(/> \[!WARNING]\s*\n([\s\S]*?)(?=\n[^>]|$)/g, '<div class="alert-warning">$1</div>');

      // ล้างตัวบ่งชี้ blockquote ที่ค้างอยู่ใน HTML จากแปลง
      bodyContentHtml = bodyContentHtml.replace(/^(>\s*)/gm, '');

      // แทนที่การเยื้องขึ้นบรรทัดใหม่ด้วยเบรก
      bodyContentHtml = bodyContentHtml.replace(/\n\s*\n/g, '<br><br>');

      mountPoint.innerHTML += `
        <div class="accordion-step-card">
          <button class="accordion-header" id="theory-header-${idx}">
            <span>${idx + 1}. ${headerTitle}</span>
            <i class="fas fa-chevron-down caret-icon"></i>
          </button>
          <div class="accordion-content hidden" id="theory-content-${idx}">
            ${bodyContentHtml}
          </div>
        </div>
      `;
    });

    // ผูกเหตุการณ์เปิด-ปิดสลับของ Accordion ทฤษฎี
    const headers = mountPoint.querySelectorAll('.accordion-header');
    headers.forEach(head => {
      head.addEventListener('click', (e) => {
        const id = e.currentTarget.id.replace('theory-header-', '');
        const content = document.getElementById(`theory-content-${id}`);
        const caret = e.currentTarget.querySelector('.caret-icon');
        
        if (content.classList.contains('hidden')) {
          content.classList.remove('hidden');
          caret.style.transform = 'rotate(180deg)';
        } else {
          content.classList.add('hidden');
          caret.style.transform = 'rotate(0deg)';
        }
      });
    });

    // กระตุ้นเรนเดอร์ KaTeX หลังติดตั้ง
    this.renderMathInView();
  }

  // สั่งแปลงรหัส KaTeX ในหน้าจอเรียนรู้
  renderMathInView() {
    try {
      if (typeof renderMathInElement !== 'undefined') {
        renderMathInElement(document.getElementById('main-working-panel'), {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false}
          ],
          throwOnError: false
        });
      }
    } catch (e) {
      console.warn("ไม่สามารถเรียกใช้ออโต้เรนเดอร์ KaTeX ได้:", e);
    }
  }

  // วาดและจัดการระบบแบบฝึกหัดทบทวน 3 ข้อ
  renderExercises(exercises, topicId) {
    const container = document.getElementById('exercise-cards-container');
    if (!container) return;
    
    container.innerHTML = "";

    // โหลดสถานะคะแนนที่เคยตอบหรือยัง
    const prog = this.progress[topicId];
    
    // โครงสร้างตัวเก็บคำตอบย่อย
    const selectedOptions = new Array(3).fill(null);
    const checkedStatus = new Array(3).fill(false); // กดยืนยันตรวจคำตอบยัง
    const showHintStatus = new Array(3).fill(false);
    const showSolutionStatus = new Array(3).fill(false);

    exercises.forEach((ex, exIdx) => {
      container.innerHTML += `
        <div class="exercise-card animate-fade-in" id="ex-card-${exIdx}">
          <div class="exercise-question" id="katex-ex-q-${exIdx}">
            ${ex.question}
          </div>
          
          <div class="exercise-options-grid">
            ${ex.options.map((opt, oIdx) => `
              <button class="ex-option-btn" id="ex-opt-btn-${exIdx}-${oIdx}" data-ex="${exIdx}" data-opt="${oIdx}">
                <span class="opt-content-math">${opt}</span>
              </button>
            `).join('')}
          </div>

          <div class="ex-buttons-panel">
            <button class="btn-primary" id="btn-ex-check-${exIdx}" disabled><i class="fas fa-check"></i> ตรวจคำตอบ</button>
            <button class="btn-warning" id="btn-ex-hint-${exIdx}"><i class="far fa-lightbulb"></i> ขอคำใบ้</button>
            <button class="btn-secondary hidden" id="btn-ex-solution-${exIdx}"><i class="fas fa-book-open"></i> วิธีทำอย่างละเอียด</button>
          </div>

          <!-- กล่องข้อความซ่อนเร้นสำหรับคำใบ้และเฉลย -->
          <div class="hint-content-box hidden" id="ex-hint-box-${exIdx}">
            💡 <strong>คำชี้แนะ:</strong> ${ex.hint}
          </div>
          <div class="solution-content-box hidden" id="ex-solution-box-${exIdx}">
            ${ex.solution}
          </div>
        </div>
      `;
    });

    // เรนเดอร์สูตรและตัวเลือกด้วย KaTeX ออโต้
    this.renderMathInView();

    // ผูกพฤติกรรมการคลิกปุ่มแบบฝึกหัด
    exercises.forEach((ex, exIdx) => {
      // 1. กดเลือกตัวเลือก
      ex.options.forEach((opt, oIdx) => {
        const btn = document.getElementById(`ex-opt-btn-${exIdx}-${oIdx}`);
        btn.addEventListener('click', (e) => {
          if (checkedStatus[exIdx]) return; // หากตรวจแล้วห้ามกดเลือกใหม่
          
          // ล้างไฮไลท์อื่น
          for (let i = 0; i < 4; i++) {
            document.getElementById(`ex-opt-btn-${exIdx}-${i}`).classList.remove('checked');
          }
          
          // ไฮไลท์ตัวนี้
          e.currentTarget.classList.add('checked');
          selectedOptions[exIdx] = oIdx;
          
          // ปลดล็อคปุ่มตรวจคำตอบ
          document.getElementById(`btn-ex-check-${exIdx}`).disabled = false;
        });
      });

      // 2. กดขอคำใบ้
      document.getElementById(`btn-ex-hint-${exIdx}`).addEventListener('click', (e) => {
        const box = document.getElementById(`ex-hint-box-${exIdx}`);
        showHintStatus[exIdx] = !showHintStatus[exIdx];
        if (showHintStatus[exIdx]) {
          box.classList.remove('hidden');
          e.currentTarget.innerHTML = `<i class="fas fa-eye-slash"></i> ซ่อนคำใบ้`;
        } else {
          box.classList.add('hidden');
          e.currentTarget.innerHTML = `<i class="far fa-lightbulb"></i> ขอคำใบ้`;
        }
      });

      // 3. กดเฉลยละเอียด
      const solBtn = document.getElementById(`btn-ex-solution-${exIdx}`);
      solBtn.addEventListener('click', (e) => {
        const box = document.getElementById(`ex-solution-box-${exIdx}`);
        showSolutionStatus[exIdx] = !showSolutionStatus[exIdx];
        
        if (showSolutionStatus[exIdx]) {
          box.classList.remove('hidden');
          this.renderMathInView();
          
          e.currentTarget.innerHTML = `<i class="fas fa-eye-slash"></i> ซ่อนวิธีทำ`;
        } else {
          box.classList.add('hidden');
          e.currentTarget.innerHTML = `<i class="fas fa-book-open"></i> วิธีทำอย่างละเอียด`;
        }
      });

      // 4. กดตรวจสอบคำตอบ
      document.getElementById(`btn-ex-check-${exIdx}`).addEventListener('click', (e) => {
        checkedStatus[exIdx] = true;
        e.currentTarget.disabled = true;
        
        const isCorrect = selectedOptions[exIdx] === ex.answer;
        const optBtn = document.getElementById(`ex-opt-btn-${exIdx}-${selectedOptions[exIdx]}`);
        
        if (isCorrect) {
          optBtn.classList.remove('checked');
          optBtn.classList.add('correct-ans');
        } else {
          optBtn.classList.remove('checked');
          optBtn.classList.add('wrong-ans');
          
          // โชว์ปุ่มถูกเฉลยด้วยสีเขียว
          document.getElementById(`ex-opt-btn-${exIdx}-${ex.answer}`).classList.add('correct-ans');
        }

        // ปลดล็อคปุ่มแสดงวิธีทำอย่างละเอียด
        solBtn.classList.remove('hidden');

        // วิเคราะห์บันทึกคะแนนรวมท้ายสุดของหัวข้อ
        this.evaluateTopicCompletion(topicId);
      });

    });
  }

  // ตรวจสอบว่าแบบฝึกหัดทำครบทั้ง 3 ข้อเพื่อเซฟความก้าวหน้าจบ Completed หรือไม่
  evaluateTopicCompletion(topicId) {
    const exCards = document.getElementById('exercise-cards-container');
    const checkedBtns = exCards.querySelectorAll('button[id^="btn-ex-check-"]:disabled');
    
    // หากมีปุ่มห้ามกด 3 ตัวแสดงว่าตอบครบแล้ว!
    if (checkedBtns.length === 3) {
      let finalScore = 0;
      const topicData = window.trigonometryLessonData.find(t => t.id === topicId);
      
      // หาคะแนนดิบ
      for (let i = 0; i < 3; i++) {
        // ค้นหาว่าเลือกตัวเลือกใด
        const checkedBtn = exCards.querySelector(`.correct-ans[data-ex="${i}"]`);
        // ตรวจสอบว่าคีย์ปุ่มที่ถูกตรงกับคำตอบจริงไหม
        const optVal = checkedBtn ? parseInt(checkedBtn.getAttribute('data-opt')) : null;
        if (optVal === topicData.exercises[i].answer) {
          finalScore++;
        }
      }

      this.saveTopicProgress(topicId, true, finalScore, 3);
      
      // แจ้งเตือนสติกเกอร์ยินดีต้อนรับนักเรียนเสร็จสิ้น
      const msg = `🎉 เยี่ยมมากครับ! คุณทำแบบฝึกหัดของ **${topicData.title}** ครบถ้วนแล้ว ได้คะแนน ${finalScore}/3 คะแนน ประวัติของคุณได้รับการจัดเก็บเรียบร้อย แนะนำให้ลุยหัวข้อถัดไปได้เลยครับ!`;
      this.sendSimulatedTutorMessage(msg);
    }
  }

  // ปลูกคอมโพเนนต์วงกลมหนึ่งหน่วย
  initUnitCircleWidget() {
    this.unitCircleVisualizer = new UnitCircleVisualizer('unitCircleCanvas', 'unit-circle-info-panel');
  }

  // ปลูกคอมโพเนนต์จำลองกราฟตรีโกณ
  initGraphExplorerWidget() {
    const config = {
      sliderA: 'slider-a',
      sliderB: 'slider-b',
      sliderC: 'slider-c',
      sliderD: 'slider-d',
      labelA: 'label-slider-a',
      labelB: 'label-slider-b',
      labelC: 'label-slider-c',
      labelD: 'label-slider-d'
    };
    this.graphExplorer = new TrigonometricGraphExplorer('graphCanvas', config, 'graph-explorer-info-panel');
  }

  // ปลูกตัวจัดการข้อสอบ 30 ข้อหลัก
  initQuizEngine() {
    this.quizEngine = new TrigonometryQuizEngine('quiz-engine-mount');
  }

  // ผูกการทำงานปุ่มพิเศษต่าง ๆ
  bindGlobalEvents() {
    // ปุ่ม แผงควบคุมครู (Sidebar toggle)
    const btnTeacher = document.getElementById('btn-teacher-dashboard-toggle');
    btnTeacher.addEventListener('click', () => {
      // ยกเลิก Active ในปุ่ม Sidebar อื่นๆ
      const menuItems = document.querySelectorAll('.menu-item');
      menuItems.forEach(b => b.classList.remove('active'));
      
      btnTeacher.classList.add('active');
      
      // ปรับซ่อนเมนูนักเรียนและข้อสอบ เปิดหน้าจอคุณครู
      document.getElementById('student-learning-view').classList.add('hidden');
      document.getElementById('student-quiz-view').classList.add('hidden');
      document.getElementById('teacher-dashboard-view').classList.remove('hidden');
      
      this.activeTopicId = 0; // ไม่มีหัวข้อเรียนหลัก
      
      // รีเฟรชฐานข้อมูลคะแนนทันทีเมื่อเปิดแดชบอร์ด
      this.refreshTeacherDashboard();
    });

    // ปุ่มสลายข้อมูลประวัติการเรียน (เคลียร์ LocalStorage) เพื่อทดสอบ
    // (สามารถเสริมคีย์บอร์ดชอร์ตคัตหรือปุ่มจางๆ ได้)
  }

  // ==========================================
  // ส่วนระบบจำลอง AI ครูคณิตศาสตร์ (AI Chatbot)
  // ==========================================
  
  initAITutorChatForTopic(topicId) {
    const messagesMount = document.getElementById('chat-messages-mount');
    if (!messagesMount) return;
    
    messagesMount.innerHTML = "";

    // ข้อความทักทายแรกเข้าของครู AI ตามหัวข้อเรียน
    const greetings = {
      1: "ทบทวนตรีโกณสามเหลี่ยมมุมฉากกันก่อนครับ! นักเรียนยังจำสูตรอัตราส่วน **ข้าม-ฉาก-ชิด** ได้ไหมครับ? แล้วค่ามุมพิเศษ $30^\\circ, 45^\\circ, 60^\\circ$ มีค่าเท่าไหร่บ้าง? หากลืมสามารถคลิกสัญลักษณ์ช่วยเหลือด้านล่างได้เลยครับ ครูเตรียมทริกจดจำไว้ให้แล้ว!",
      2: "มาลองขยับเล่น **ตัวจำลองวงกลมหนึ่งหน่วย** ซ้ายมือดูนะครับ! ลากแกนจุดปลายเพื่อดูว่าเมื่อมุมเปลี่ยนไป ค่าคู่อันดับ $(x, y) = (\\cos\\theta, \\sin\\theta)$ จะแสดงพิกัดบวกและลบตามควอดรันต์ได้อย่างไร ลองลากไปที่ $120^\\circ$ หรือ $210^\\circ$ ดูสิครับครูอยากรู้ค่าพิกัด!",
      3: "ในหัวข้อไซน์โคไซน์ เราเจาะจงลึกในแง่ของเรนจ์และขอบเขตซึ่งไม่มีทางเกิน $[-1, 1]$ รวมถึงที่มาของเอกลักษณ์ $\\sin^2 \\theta + \\cos^2 \\theta = 1$ มีข้อสงสัยจุดไหนถามครูได้เลยนะ!",
      4: "หัวข้อนี้ซับซ้อนหน่อยครับเพราะฟังก์ชัน $\\tan, \\sec$ มีการหารซึ่งตัวหารห้ามเป็นศูนย์ จุดอสมการนั้นทำให้เกิดเส้นกำกับแนวดิ่ง (Asymptote) บนกราฟ! ถามครูได้นะถ้ายังมองโดเมนไม่ออก",
      5: "เรียนเรื่องการลดรูปมุมใหญ่ด้วยReference Angle และกฎ CAST ครับ! สโลแกนช่วยจำ: **All-Sin-Tan-Cos** (จตุภาค 1 ถึง 4) ใครเป็นบวกบ้าง ลองจิ้มคำแนะนำจำง่ายด้านล่างสิครับ!",
      6: "มาวิเคราะห์ลักษณะกราฟลูกคลื่น $y = A\\sin(Bx+C)+D$ ซ้ายมือกันนะครับ ลองเลื่อนสไลเดอร์ $A$ เพื่อดูการแผ่ขยายแอมพลิจูด หรือลองขยับคาบ $B$ คลื่นจะหดสั้นหรือยืดยาวออกชัดเจนมาก!",
      7: "สูตรผลบวกผลต่าง มุมสองเท่าและมุมครึ่งหนึ่งเยอะมากครับ! ครูได้พิสูจน์ที่มาของสูตรรากฐาน $\\cos(A-B)$ ให้ดูแล้ว ด้านล่างมีวิธีจำและคำอธิบายทริกการดัดแปลงสูตรเพียบเลยครับ",
      8: "ฟังก์ชันผกผันอาร์ค (arcsin, arccos, arctan) มีข้อจำกัดเรื่องเรนจ์มุมที่เรียกว่ากิ่งค่าสำคัญ (Principal Value Branch) ห้ามสับสนตอบมุมติดลบนอกกรอบนะครับ! ครูช่วยทบทวนขอบเขตให้ได้นะ",
      9: "การแก้สมการหาช่วงทั่วไปแบบ $+2n\\pi$ และบวกคาบ $n\\pi$ ของแทนเจนต์มักเป็นจุดพลาดของนักเรียนม.ปลาย มีโจทย์ข้อไหนติดขัดลองส่งมาคุยกับครูได้ครับ!",
      10: "กฎของไซน์และกฎของโคไซน์ช่วยวิเคราะห์สามเหลี่ยมทั่วไปที่ไม่มีมุมฉากครับ ทริก: ทราบคู่ตรงข้ามคู่หนึ่ง $\\implies$ ไซน์, ทราบสองด้านมุมระหว่างกลาง $\\implies$ โคไซน์ ลองดูทริกสิครับ!",
      11: "หัวข้อสุดท้ายคือโจทย์ประยุกต์มุมเงยและมุมก้ม! มีจุดควรระวังคือมุมต้องเริ่มกางออกเทียบระดับดินระนาบขนานเสมอ ห้ามกางแนวดิ่งเด็ดขาด! ลองทำโจทย์ประยุกต์และขอคำอธิบายเพิ่มเติมได้ครับ"
    };

    messagesMount.innerHTML = `
      <div class="chat-bubble tutor animate-fade-in">
        ${greetings[topicId]}
      </div>
    `;
    this.renderChatMath(messagesMount);

    // ตั้งค่าปุ่มด่วน (Quick Suggestion Chips)
    const suggestionsMount = document.getElementById('chat-quick-suggestions');
    if (!suggestionsMount) return;

    const quickChips = {
      1: ["ขอทริกจำ ชิด-ข้าม-ฉาก", "สูตรส่วนกลับคืออะไรบ้าง?", "ทบทวนวิธีเปิดมุม 30°/60°"],
      2: ["แปลง องศา ↔ เรเดียน ยังไง?", "กฎเครื่องหมาย CAST คืออะไร?", "ทำไมรัศมีวงกลมต้องยาว 1 หน่วย?"],
      3: ["เรนจ์ของ sin และ cos ทำไมต้อง [-1,1]?", "พิสูจน์สูตร sin²θ + cos²θ = 1", "ฟังก์ชันคี่และฟังก์ชันคู่คืออะไร?"],
      4: ["ทำไม tan 90° ถึงหาค่าไม่ได้?", "Asymptote (เส้นกำกับ) บนกราฟคืออะไร?", "โดเมนของ sec x มีเงื่อนไขอะไรบ้าง?"],
      5: ["ขอทริกช่วยจำกฎ CAST", "มุมร่วม (Co-function) มีที่มายังไง?", "Reference Angle (มุมประกอบ) หาอย่างไร?"],
      6: ["คาบกับแอมพลิจูดต่างกันอย่างไร?", "สูตรคำนวณคาบ 2π/B มาจากไหน?", "เลื่อนเฟสชิฟต์ไปขวาหรือซ้ายดูอย่างไร?"],
      7: ["ขอสูตรผลรวมตรีโกณมิติทั้งหมด", "ขอสูตรมุมสองเท่าและการปรับสูตร", "พิสูจน์ $\\sin 2A = 2\\sin A \\cos A$"],
      8: ["ความแตกต่างของ arcsin x กับ 1/sin x", "ทำไมต้องบีบจำกัดเรนจ์อาร์คตรีโกณ?", "หาค่า $\\arcsin(-1/2)$ ให้ดูหน่อย"],
      9: ["การพิสูจน์เอกลักษณ์ตรีโกณมีทริกอย่างไร?", "ทำไมคำตอบทั่วไปต้องมี $2n\\pi$?", "จงแก้สมการ $\\sin x = 0$"],
      10: ["ความต่างระหว่างกฎไซน์กับกฎโคไซน์", "กรณี SSA ที่คลุมเครือมีลักษณะอย่างไร?", "พิสูจน์กฎของโคไซน์เชิงฟังก์ชัน"],
      11: ["มุมก้มกับมุมเงยวัดเทียบแกนตั้งได้ไหม?", "วิธีแก้โจทย์แบบ 2 สามเหลี่ยมเชื่อมโยง", "โจทย์ประยุกต์ดวงอาทิตย์ตกทำอย่างไร?"]
    };

    suggestionsMount.innerHTML = "";
    quickChips[topicId].forEach(chip => {
      suggestionsMount.innerHTML += `
        <span class="suggestion-chip" onclick="window.trigonometryTutorApp.handleChatInput('${chip}')">${chip}</span>
      `;
    });

    // ผูกกล่องส่งข้อความ
    const btnSend = document.getElementById('btn-send-chat-msg');
    const input = document.getElementById('ai-chat-input-box');
    
    // ล้างตัวดักจับเหตุการณ์เก่า
    const newBtn = btnSend.cloneNode(true);
    btnSend.parentNode.replaceChild(newBtn, btnSend);
    
    const newInput = input.cloneNode(true);
    input.parentNode.replaceChild(newInput, input);

    newBtn.addEventListener('click', () => {
      const val = newInput.value.trim();
      if (val) {
        this.handleChatInput(val);
        newInput.value = "";
      }
    });

    newInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const val = newInput.value.trim();
        if (val) {
          this.handleChatInput(val);
          newInput.value = "";
        }
      }
    });
  }

  // ฟังก์ชัน helper เรนเดอร์สูตรคณิตศาสตร์ใน chat container
  renderChatMath(container) {
    try {
      if (typeof renderMathInElement !== 'undefined' && container) {
        renderMathInElement(container, {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$',  right: '$',  display: false}
          ],
          throwOnError: false
        });
      }
    } catch (e) {
      console.warn('renderChatMath error:', e);
    }
  }

  // จัดการการส่งข้อความ
  handleChatInput(text) {
    const messagesMount = document.getElementById('chat-messages-mount');
    
    // 1. เรนเดอร์ข้อความของนักเรียนฝั่งขวา
    messagesMount.innerHTML += `
      <div class="chat-bubble user animate-fade-in">
        ${text}
      </div>
    `;
    messagesMount.scrollTop = messagesMount.scrollHeight;

    // 2. จำลองเอฟเฟกต์ประมวลผลคำตอบ
    const thinkingId = 'thinking-' + Date.now();
    messagesMount.innerHTML += `
      <div class="chat-bubble tutor animate-fade-in" id="${thinkingId}">
        <i class="fas fa-spinner fa-spin"></i> ครู AI กำลังทบทวนตำรา...
      </div>
    `;
    messagesMount.scrollTop = messagesMount.scrollHeight;

    // 3. เรียกหาคำตอบจำลองและเรนเดอร์สูตร
    setTimeout(() => {
      const thinkingEl = document.getElementById(thinkingId);
      if (thinkingEl) thinkingEl.remove();
      
      const answer = this.generateSimulatedTutorResponse(text);
      
      messagesMount.innerHTML += `
        <div class="chat-bubble tutor animate-fade-in">
          ${answer}
        </div>
      `;
      
      // เรียก renderMathInElement ครอบคลุมทั้ง chat body
      this.renderChatMath(messagesMount);
      messagesMount.scrollTop = messagesMount.scrollHeight;
    }, 800);
  }

  // ยิงคำตอบข้อความกระตุ้นใจโดยตรง
  sendSimulatedTutorMessage(text) {
    const messagesMount = document.getElementById('chat-messages-mount');
    if (!messagesMount) return;

    messagesMount.innerHTML += `
      <div class="chat-bubble tutor animate-fade-in">
        ${text}
      </div>
    `;
    this.renderChatMath(messagesMount);
    messagesMount.scrollTop = messagesMount.scrollHeight;
  }

  // สมองกลจำลองคำตอบคณิตศาสตร์ของครู AI (Knowledge Base Responses)
  generateSimulatedTutorResponse(questionText) {
    const q = questionText.toLowerCase();

    // หัวข้อที่ 1
    if (q.includes("ชิด-ข้าม-ฉาก") || q.includes("ทริกจำ")) {
      return "💡 **ทริกช่วยจำอัตราส่วนตรีโกณมิติง่ายๆ ระดับตำนาน:**<br>" +
             "1. **ไซน์ (sin): ข้าม / ฉาก** (ด้านตรงข้ามมุม / ด้านตรงข้ามมุมฉาก)<br>" +
             "2. **โคไซน์ (cos): ชิด / ฉาก** (ด้านประชิดมุม / ด้านตรงข้ามมุมฉาก)<br>" +
             "3. **แทนเจนต์ (tan): ข้าม / ชิด** (ด้านตรงข้ามมุม / ด้านประชิดมุม)<br>" +
             "**ท่องจำสั้นๆ:** *'ข้ามฉาก, ชิดฉาก, ข้ามชิด'* ท่องบ่อยๆ จะจำขึ้นใจแน่นอนครับ!";
    }
    if (q.includes("ส่วนกลับ")) {
      return "ฟังก์ชันส่วนกลับมีบทบาทสำคัญดังนี้ครับ:<br>" +
             "*   $\\csc\\theta$ เป็นส่วนกลับของ $\\sin\\theta \\implies \\csc\\theta = \\frac{1}{\\sin\\theta}$<br>" +
             "*   $\\sec\\theta$ เป็นส่วนกลับของ $\\cos\\theta \\implies \\sec\\theta = \\frac{1}{\\cos\\theta}$<br>" +
             "*   $\\cot\\theta$ เป็นส่วนกลับของ $\\tan\\theta \\implies \\cot\\theta = \\frac{1}{\\tan\\theta}$ หรือ $\\frac{\\cos\\theta}{\\sin\\theta}$<br>" +
             "จำง่ายๆ ว่าตัวหน้าสะกดสลับกันครับ! (s คู่กับ c, c คู่กับ s)";
    }
    if (q.includes("30°/60°") || q.includes("มุมพิเศษ")) {
      return "การเปิดมุมพิเศษ 30° และ 60° สามารถใช้ **ทริกมือซ้าย** ยอดนิยมได้ครับ:<br>" +
             "1. ให้หงายมือซ้ายขึ้น นิ้วโป้ง=0°, นิ้วชี้=30°, นิ้วกลาง=45°, นิ้วนาง=60°, นิ้วก้อย=90°<br>" +
             "2. ต้องการหามุมไหนให้พับนิ้วนั้นลง<br>" +
             "3. สูตรหาค่าคือ $\\frac{\\sqrt{\\text{นิ้วที่เหลือ}}}{2}$ โดยฝั่งซ้ายของนิ้วที่พับคือค่า $\\sin$ และฝั่งขวาคือค่า $\\cos$<br>" +
             "ตัวอย่าง: หาค่า $\\sin 30^\\circ$ พับนิ้วชี้ลง ทางซ้ายเหลือนิ้วโป้ง 1 นิ้ว $\\implies \\frac{\\sqrt{1}}{2} = 1/2$ พอดีเป๊ะครับ!";
    }

    // หัวข้อที่ 2
    if (q.includes("องศา ↔ เรเดียน") || q.includes("แปลง")) {
      return "การแปลงหน่วยมุมระหว่างองศาและเรเดียน มีกฎเหล็กคณิตศาสตร์คือ **$\\pi$ เรเดียน = $180^\\circ$** ครับ<br>" +
             "*   **หากต้องการแปลงองศา ➔ เรเดียน:** ให้คูณด้วย $\\frac{\\pi}{180}$<br>" +
             "    *ตัวอย่าง:* $60^\\circ \\times \\frac{\\pi}{180} = \\frac{\\pi}{3}$ เรเดียน<br>" +
             "*   **หากต้องการแปลงเรเดียน ➔ องศา:** ให้แทนค่า $\\pi$ เป็น $180^\\circ$ หรือคูณด้วย $\\frac{180}{\\pi}$<br>" +
             "    *ตัวอย่าง:* $\\frac{5\\pi}{6} = \\frac{5 \\times 180^\\circ}{6} = 150^\\circ$";
    }
    if (q.includes("กฎเครื่องหมาย cast") || q.includes("cast")) {
      return "🧭 **กฎการจำเครื่องหมาย CAST (All-Sin-Tan-Cos):**<br>" +
             "วนทวนเข็มนาฬิกาตามลำดับควอดรันต์ 1, 2, 3, 4:<br>" +
             "*   **Q1 (A - ALL):** ทุกฟังก์ชันตรีโกณมิติมีค่าเป็น **บวก (+)** ทั้งหมด<br>" +
             "*   **Q2 (S - SIN):** เฉพาะ **$\\sin$** (และ $\\csc$) เท่านั้นที่มีค่าเป็น **บวก (+)** ที่เหลือเป็นลบ<br>" +
             "*   **Q3 (T - TAN):** เฉพาะ **$\\tan$** (และ $\\cot$) เท่านั้นที่มีค่าเป็น **บวก (+)** ที่เหลือเป็นลบ<br>" +
             "*   **Q4 (C - COS):** เฉพาะ **$\\cos$** (และ $\\sec$) เท่านั้นที่มีค่าเป็น **บวก (+)** ที่เหลือเป็นลบ<br>" +
             "จำง่ายๆ ว่า *'All Star T-C'* หรือ *'All Singers Take Cash'* ครับ!";
    }

    // หัวข้อที่ 3
    if (q.includes("sin²θ + cos²θ = 1") || q.includes("พิสูจน์สูตร")) {
      return "การพิสูจน์เอกลักษณ์ $\\sin^2\\theta + \\cos^2\\theta = 1$ อิงจากวงกลมหนึ่งหน่วยโดยตรงครับ:<br>" +
             "1. สมการวงกลมหนึ่งหน่วยคือ $x^2 + y^2 = 1$<br>" +
             "2. จุดปลายบนวงกลมหนึ่งหน่วยมีพิกัดทางแกน $X$ เป็น $x = \\cos\\theta$ และแกน $Y$ เป็น $y = \\sin\\theta$<br>" +
             "3. นำพิกัดไปแทนลงในสมการวงกลมตรงๆ: $(\\cos\\theta)^2 + (\\sin\\theta)^2 = 1$<br>" +
             "4. จะได้เอกลักษณ์ยอดฮิต: $\\sin^2\\theta + \\cos^2\\theta = 1$ เป็นจริงเสมอสำหรับทุกๆ มุมจำนวนจริงครับ!";
    }

    // หัวข้อที่ 6
    if (q.includes("คาบ") && q.includes("แอมพลิจูด")) {
      return "สององค์ประกอบสำคัญในการวิเคราะห์คลื่นครับ:<br>" +
             "1. **แอมพลิจูด (Amplitude):** วัดจากเส้นกลางสมมาตรขึ้นไปหายอดคลื่น (ความสูงคลื่น) หาจากค่าสัมบูรณ์ของสัมประสิทธิ์หน้าสมการ $|A|$<br>" +
             "2. **คาบ (Period):** ความยาวบนแกนราบที่ใช้ครบลูปคลื่น 1 รอบ หาจากสูตร $\\frac{2\\pi}{|B|}$ (สำหรับไซน์/โคไซน์) และ $\\frac{\\pi}{|B|}$ (สำหรับแทนเจนต์)<br>" +
             "ลองสไลเดอร์หน้าปรับกราฟเพื่อมองภาพไดนามิกได้ชัดเจนครับ!";
    }

    // หัวข้อที่ 7
    if (q.includes("สูตรผลรวม") || q.includes("ผลบวกมุม")) {
      return "นี่คือสูตรตรีโกณมิติชุดผลรวมมุมที่สำคัญมากครับ:<br>" +
             "$$\\sin(A \\pm B) = \\sin A \\cos B \\pm \\cos A \\sin B$$" +
             "$$\\cos(A \\pm B) = \\cos A \\cos B \\mp \\sin A \\sin B \\quad \\text{(เครื่องหมายสลับกัน!)}$$" +
             "$$\\tan(A \\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A \\tan B}$$" +
             "ทริกจดจำไซน์: *'ไซน์-คอส คอส-ไซน์ เครื่องหมายเหมือนเดิม'*<br>" +
             "ทริกจดจำโคไซน์: *'คอส-คอส ไซน์-ไซน์ เครื่องหมายกลับด้าน'*";
    }

    // คำตอบทั่วไปสำหรับคำถามนอกเรื่องหรือวิชาการทั่วไป
    return "เป็นคำถามที่ดีมากเลยครับเกี่ยวกับการศึกษาฟังก์ชันตรีโกณมิติ ม.5!<br>" +
           "เพื่อให้พวกเราบรรลุเป้าหมายตามหลักสูตรการสอนที่สมบูรณ์แบบ ครูแนะนำให้พวกเราศึกษาเนื้อหาทฤษฎีในแต่ละกรอบ และฝึกทำแบบฝึกหัด 3 ข้อเพื่อเซฟความก้าวหน้า หากสงสัยโจทย์คณิตศาสตร์ข้อใดเพิ่มเติม สามารถสอบถามครูมาได้โดยตรงเลยนะครับ!";
  }

  // ==========================================
  // ส่วนแผงควบคุมคุณครู (Teacher Dashboard)
  // ==========================================

  initTeacherDashboard() {
    // ผูกฟอร์มการตั้งค่า Firebase config
    const form = document.getElementById('firebase-config-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const apiKey = document.getElementById('fb-api-key').value.trim();
        const projectId = document.getElementById('fb-project-id').value.trim();
        const appId = document.getElementById('fb-app-id').value.trim();

        if (apiKey && projectId) {
          const config = {
            apiKey: apiKey,
            authDomain: `${projectId}.firebaseapp.com`,
            projectId: projectId,
            storageBucket: `${projectId}.appspot.com`,
            appId: appId || ""
          };
          
          window.firebaseHandler.saveConfig(config);
          this.refreshTeacherDashboard();
          alert("บันทึกการตั้งค่าฐานข้อมูล Firebase และทำเชื่อมต่อคลาวด์สำเร็จเรียบร้อยแล้ว!");
        } else {
          alert("กรุณากรอก API Key และ Project ID อย่างถูกต้องด้วยครับ");
        }
      });

      // ปุ่มเคลียร์ดิสคอนเนกต์ Firebase
      document.getElementById('btn-firebase-disconnect').addEventListener('click', () => {
        window.firebaseHandler.clearConfig();
        this.refreshTeacherDashboard();
        alert("ตัดการเชื่อมต่อกับ Firebase เรียบร้อยแล้ว (ระบบกลับเข้าสู่การทำงานด้วย Local Storage เครื่อง)");
      });
    }

    // ปุ่มรีเฟรชแดชบอร์ด
    document.getElementById('btn-refresh-dashboard').addEventListener('click', () => {
      this.refreshTeacherDashboard();
    });

    // ค้นหาตารางเรียลไทม์
    const searchInput = document.getElementById('dashboard-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.filterStudentTable(e.target.value.trim());
      });
    }

    // ปุ่มส่งออกคะแนนเป็นไฟล์ CSV
    document.getElementById('btn-export-scores-csv').addEventListener('click', () => {
      this.exportStudentScoresToCSV();
    });
  }

  // โหลดและคำนวณสรุปสถิติคะแนนทั้งหมด
  async refreshTeacherDashboard() {
    const tableBody = document.getElementById('student-scores-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = `<tr><td colspan="9" class="text-center"><i class="fas fa-spinner fa-spin"></i> กำลังดาวน์โหลดประวัติคะแนนสอบนักเรียนจากฐานข้อมูล...</td></tr>`;

    // ตรวจสอบอัปเดต Badge คีย์
    const badge = document.getElementById('fb-status-badge');
    if (window.firebaseHandler.isConfigured) {
      badge.className = "badge-tag retry-badge";
      badge.innerHTML = `🟢 สถานะ: เชื่อมต่อ Firebase คลาวด์`;
      
      // ดึงการตั้งค่ามาใส่ในช่องกรอก (ยกเว้น API key สำหรับความปลอดภัย)
      const savedConfig = JSON.parse(localStorage.getItem('trig_tutor_firebase_config') || '{}');
      document.getElementById('fb-project-id').value = savedConfig.projectId || "";
      document.getElementById('fb-app-id').value = savedConfig.appId || "";
    } else {
      badge.className = "badge-tag";
      badge.innerHTML = `🔴 สถานะ: ทำงานด้วย Local Storage`;
    }

    // ดึงรายชื่อนักเรียนจากฐานข้อมูลหลัก
    const studentsList = await window.firebaseHandler.fetchAllStudentResults();
    this.studentsCachedList = studentsList; // เก็บแคชไว้ค้นหาแบบด่วน

    this.renderStudentTable(studentsList);
    this.calculateAnalytics(studentsList);
  }

  // วาดข้อมูลนักเรียนในตาราง HTML
  renderStudentTable(list) {
    const tableBody = document.getElementById('student-scores-table-body');
    if (!tableBody) return;
    
    if (list.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" class="text-center" style="color: var(--text-dark); padding: 24px;">ยังไม่มีข้อมูลผลการสอบนักเรียนในระบบ</td></tr>`;
      return;
    }

    tableBody.innerHTML = "";
    list.forEach(student => {
      const timeMin = Math.floor(student.timeSpentSeconds / 60);
      const timeSec = student.timeSpentSeconds % 60;
      
      let scoreClass = student.passed ? 'passed-text font-bold' : 'failed-text font-bold';
      let starIcons = "";
      for (let i = 1; i <= 5; i++) {
        if (i <= student.satisfactionRating) {
          starIcons += '<i class="fas fa-star text-yellow" style="font-size:11px"></i>';
        } else {
          starIcons += '<i class="far fa-star text-dark" style="font-size:11px"></i>';
        }
      }

      tableBody.innerHTML += `
        <tr class="student-row">
          <td>${student.formattedDate}</td>
          <td class="student-name-cell font-bold">${student.studentName}</td>
          <td>${student.studentClass}</td>
          <td class="${scoreClass}">${student.score} / ${student.totalQuestions}</td>
          <td>${student.percentage}%</td>
          <td>${student.passed ? '<span class="passed-text">ผ่าน</span>' : '<span class="failed-text">ไม่ผ่าน</span>'}</td>
          <td>${timeMin} นาที ${timeSec} วิ</td>
          <td style="white-space: nowrap;">${starIcons} (${student.satisfactionRating}/5)</td>
          <td style="max-width: 250px; font-size:12px; color:var(--text-soft)" title="${student.satisfactionFeedback || ''}">${student.satisfactionFeedback || '-'}</td>
        </tr>
      `;
    });
  }

  // ตัวกรองตารางค้นหาคำ
  filterStudentTable(searchText) {
    if (!this.studentsCachedList) return;
    
    if (!searchText) {
      this.renderStudentTable(this.studentsCachedList);
      return;
    }

    const filtered = this.studentsCachedList.filter(student => {
      const name = student.studentName.toLowerCase();
      const cls = student.studentClass.toLowerCase();
      const search = searchText.toLowerCase();
      return name.includes(search) || cls.includes(search);
    });

    this.renderStudentTable(filtered);
  }

  // คำนวณความเฉลี่ยและสถิติของผู้สอบทั้งหมด
  calculateAnalytics(list) {
    const total = list.length;
    let avgScore = 0;
    let passCount = 0;
    let avgSat = 0;

    if (total > 0) {
      let sumScore = 0;
      let sumSat = 0;
      
      list.forEach(student => {
        sumScore += student.score;
        sumSat += student.satisfactionRating;
        if (student.passed) {
          passCount++;
        }
      });

      avgScore = sumScore / total;
      avgSat = sumSat / total;
    }

    const passRate = total > 0 ? (passCount / total) * 100 : 0;

    // อัปเดตลงบนจอภาพ
    document.getElementById('stat-total-students').innerText = `${total} คน`;
    document.getElementById('stat-average-score').innerText = `${avgScore.toFixed(1)} / 30`;
    document.getElementById('stat-pass-rate').innerText = `${passRate.toFixed(1)}%`;
    document.getElementById('stat-avg-satisfaction').innerHTML = `<i class="fas fa-star text-yellow"></i> ${avgSat.toFixed(1)} / 5.0`;
  }

  // ส่งออกผลสอบนักเรียนเป็น CSV เพื่อนำไปใช้ต่อใน Excel อย่างไม่เพี้ยน
  exportStudentScoresToCSV() {
    if (!this.studentsCachedList || this.studentsCachedList.length === 0) {
      alert("ไม่มีข้อมูลคะแนนสอบของนักเรียนเพื่อดาวน์โหลดในขณะนี้");
      return;
    }

    // สร้างหัวแถวของไฟล์
    let csvContent = "\ufeff"; // ใส่ UTF-8 BOM เพื่อให้ Excel ภาษาไทยอ่านออกร้อยเปอร์เซ็นต์
    csvContent += "วันเวลาทำข้อสอบ,ชื่อ-นามสกุล,ชั้นเรียน/เลขที่,คะแนนดิบ (30),เปอร์เซ็นต์,สถานะสอบ,เวลาที่ใช้ (วินาที),ระดับความพึงพอใจ (5),ข้อเสนอแนะเพิ่มเติม\n";

    this.studentsCachedList.forEach(student => {
      // ทำความสะอาดข้อคิดเห็นเพื่อไม่ให้ทำบรรทัดใน CSV พัง
      const feedbackClean = (student.satisfactionFeedback || "").replace(/,/g, " ").replace(/\n/g, " ");
      
      const row = [
        student.formattedDate,
        student.studentName,
        student.studentClass,
        student.score,
        student.percentage,
        student.passed ? "ผ่าน" : "ไม่ผ่าน",
        student.timeSpentSeconds,
        student.satisfactionRating,
        feedbackClean
      ].join(",");
      
      csvContent += row + "\n";
    });

    // สร้างไฟล์และสั่งดาวน์โหลดผ่านเบราว์เซอร์
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    // ตั้งชื่อไฟล์ตามเวลาปัจจุบัน
    const timeStamp = new Date().toISOString().split('T')[0];
    link.setAttribute("href", url);
    link.setAttribute("download", `รายงานผลสอบตรีโกณมิติม5_${timeStamp}.csv`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// โหลด App เมื่อเบราว์เซอร์พร้อมรันสคริปต์
window.addEventListener('DOMContentLoaded', () => {
  window.trigonometryTutorApp = new TrigonometryTutorApp();
});
