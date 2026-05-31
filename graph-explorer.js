// graph-explorer.js
// ระบบตัวแบบจำลองกราฟฟังก์ชันแบบโต้ตอบ (Interactive Graph Visualizer) สำหรับฟังก์ชันตรีโกณมิติ

class TrigonometricGraphExplorer {
  constructor(canvasId, slidersConfig, infoPanelId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.infoPanel = document.getElementById(infoPanelId);
    
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    
    // พารามิเตอร์เริ่มต้น
    this.A = 1.0; // แอมพลิจูด
    this.B = 1.0; // คาบ
    this.C = 0.0; // เฟสชิฟต์
    this.D = 0.0; // เลื่อนแนวตั้ง
    
    this.funcType = 'sin'; // ฟังก์ชันตั้งต้น sin หรือ cos

    this.sliders = slidersConfig; // เก็บการตั้งค่าคีย์ของสไลเดอร์
    
    this.bindSliders();
    this.draw();
    this.updateInfo();
  }

  // ผูกตัวปรับ Slider บนหน้าจอเว็บเข้ากับตัวแปรในแคนวาส
  bindSliders() {
    const updateAndDraw = () => {
      this.A = parseFloat(document.getElementById(this.sliders.sliderA).value);
      this.B = parseFloat(document.getElementById(this.sliders.sliderB).value);
      this.C = parseFloat(document.getElementById(this.sliders.sliderC).value);
      this.D = parseFloat(document.getElementById(this.sliders.sliderD).value);
      
      // อัปเดตตัวเลขแสดงผลข้างปุ่มสไลเดอร์
      document.getElementById(this.sliders.labelA).innerText = this.A.toFixed(1);
      document.getElementById(this.sliders.labelB).innerText = this.B.toFixed(1);
      
      // แปลงค่า C ให้อยู่ในเทอมของค่าไพน์สำหรับแสดงผลข้างปุ่มสไลเดอร์
      const cFrac = this.C / Math.PI;
      document.getElementById(this.sliders.labelC).innerText = `${cFrac.toFixed(2)}π`;
      document.getElementById(this.sliders.labelD).innerText = this.D.toFixed(1);

      this.draw();
      this.updateInfo();
    };

    // เชื่อมพฤติกรรมสไลเดอร์เข้ากับฟังก์ชันอัปเดต
    const sliderIds = [this.sliders.sliderA, this.sliders.sliderB, this.sliders.sliderC, this.sliders.sliderD];
    sliderIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', updateAndDraw);
      }
    });

    // ปุ่มเลือกชนิดฟังก์ชัน sin / cos
    const btnSin = document.getElementById('btn-graph-sin');
    const btnCos = document.getElementById('btn-graph-cos');
    
    if (btnSin && btnCos) {
      btnSin.addEventListener('click', () => {
        this.funcType = 'sin';
        btnSin.classList.add('active');
        btnCos.classList.remove('active');
        this.draw();
        this.updateInfo();
      });
      btnCos.addEventListener('click', () => {
        this.funcType = 'cos';
        btnCos.classList.add('active');
        btnSin.classList.remove('active');
        this.draw();
        this.updateInfo();
      });
    }
  }

  // วาดกราฟและแกน
  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    
    // อัตราส่วนสเกลพิกเซลต่อหน่วยคณิตศาสตร์ (1 หน่วย = 45 พิกเซล)
    const scaleX = 45; 
    const scaleY = 45;

    // 1. วาดเส้นตะแกรงตารางกริด (Subtle Grid)
    this.ctx.strokeStyle = '#23283c';
    this.ctx.lineWidth = 1;
    
    // กริดแนวตั้ง (ลากทุกๆ ระยะไพน์ส่วนสี่: pi/4)
    const stepX = (Math.PI / 4) * scaleX;
    for (let x = centerX; x < this.width; x += stepX) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }
    for (let x = centerX - stepX; x > 0; x -= stepX) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }
    
    // กริดแนวนอน
    const stepY = 1 * scaleY;
    for (let y = centerY; y < this.height; y += stepY) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }
    for (let y = centerY - stepY; y > 0; y -= stepY) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }

    // 2. วาดแกนสมมาตรกลาง (แกน X และ แกน Y หลัก)
    this.ctx.strokeStyle = '#4b5066';
    this.ctx.lineWidth = 2;
    
    // แกน X
    this.ctx.beginPath();
    this.ctx.moveTo(0, centerY);
    this.ctx.lineTo(this.width, centerY);
    this.ctx.stroke();
    
    // แกน Y
    this.ctx.beginPath();
    this.ctx.moveTo(centerX, 0);
    this.ctx.lineTo(centerX, this.height);
    this.ctx.stroke();

    // เขียนพิกัดตัวเลขระบุบนแกน
    this.ctx.fillStyle = '#838eaf';
    this.ctx.font = '10px Prompt, sans-serif';
    
    // เขียนชื่อมุมบนแกน X เช่น pi, 2pi
    const labelsX = [
      { pos: -2 * Math.PI, text: '-2π' },
      { pos: -Math.PI, text: '-π' },
      { pos: 0, text: '0' },
      { pos: Math.PI, text: 'π' },
      { pos: 2 * Math.PI, text: '2π' }
    ];
    labelsX.forEach(lbl => {
      const x = centerX + lbl.pos * scaleX;
      this.ctx.fillText(lbl.text, x - 6, centerY + 15);
    });

    // เขียนค่าแอมพลิจูดความสูงบนแกน Y
    const labelsY = [-3, -2, -1, 1, 2, 3];
    labelsY.forEach(val => {
      const y = centerY - val * scaleY;
      this.ctx.fillText(val.toString(), centerX + 10, y + 4);
    });

    // 3. วาดเส้นขยับดิ่ง (Vertical Shift Baseline: $y = D$)
    if (this.D !== 0) {
      this.ctx.strokeStyle = 'rgba(255, 91, 121, 0.4)';
      this.ctx.lineWidth = 1.5;
      this.ctx.setLineDash([5, 5]); // วาดเป็นเส้นประ
      this.ctx.beginPath();
      this.ctx.moveTo(0, centerY - this.D * scaleY);
      this.ctx.lineTo(this.width, centerY - this.D * scaleY);
      this.ctx.stroke();
      this.ctx.setLineDash([]); // รีเซ็ตเส้นทึบปกติ
      
      // ข้อความกำกับระดับแกนกลางสมมาตรใหม่
      this.ctx.fillStyle = '#ff5b79';
      this.ctx.fillText(`y = ${this.D}`, 10, centerY - this.D * scaleY - 6);
    }

    // 4. พล็อตกราฟคลื่นตรีโกณมิติ (Sine/Cosine Wave)
    this.ctx.strokeStyle = '#6c74ff';
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    
    let isFirst = true;
    for (let pixelX = 0; pixelX < this.width; pixelX++) {
      // แปลงตำแหน่งพิกเซล X บนหน้าจอคอมพิวเตอร์ กลับเป็นพิกัดคณิตศาสตร์ radians (แกน X วิ่งตั้งแต่ประมาณ -4.5 ถึง 4.5)
      const mathX = (pixelX - centerX) / scaleX;
      
      // คำนวณค่า Y ตามสมการ $y = A \\sin(Bx + C) + D$ หรือ $y = A \\cos(Bx + C) + D$
      let mathY = 0;
      if (this.funcType === 'sin') {
        mathY = this.A * Math.sin(this.B * mathX + this.C) + this.D;
      } else {
        mathY = this.A * Math.cos(this.B * mathX + this.C) + this.D;
      }
      
      // แปลงพิกัดคณิตศาสตร์ Y กลับมาเป็นตำแหน่งพิกเซลบนหน้าจอ
      const pixelY = centerY - mathY * scaleY;
      
      if (isFirst) {
        this.ctx.moveTo(pixelX, pixelY);
        isFirst = false;
      } else {
        this.ctx.lineTo(pixelX, pixelY);
      }
    }
    this.ctx.stroke();

    // 5. วาดไฮไลท์ชี้วัดแอมพลิจูด (Amplitude Indicator) บนยอดคลื่น
    if (this.A !== 0) {
      // ค้นหาตำแหน่งยอดคลื่นใกล้ๆ ศูนย์
      // เพื่อหาพิกัดวาดลูกศรชี้วัดแนวตั้ง
      const mathXForPeak = (this.funcType === 'sin' ? (Math.PI / 2 - this.C) / this.B : (0 - this.C) / this.B);
      const pixelPeakX = centerX + mathXForPeak * scaleX;
      
      // ตรวจสอบว่าพิกัดตกอยู่ในแคนวาสหรือไม่
      if (pixelPeakX > 20 && pixelPeakX < this.width - 20) {
        const peakMathY = this.A + this.D;
        const baseMathY = this.D;
        
        const pixelPeakY = centerY - peakMathY * scaleY;
        const pixelBaseY = centerY - baseMathY * scaleY;
        
        // วาดเส้นแนวตั้งสีเหลืองเชื่อมฐาน
        this.ctx.strokeStyle = '#ffc837';
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.moveTo(pixelPeakX, pixelBaseY);
        this.ctx.lineTo(pixelPeakX, pixelPeakY);
        this.ctx.stroke();

        // วาดหัวลูกศร
        this.ctx.fillStyle = '#ffc837';
        this.ctx.beginPath();
        const arrowDir = this.A > 0 ? -1 : 1;
        this.ctx.moveTo(pixelPeakX, pixelPeakY);
        this.ctx.lineTo(pixelPeakX - 5, pixelPeakY + arrowDir * 8);
        this.ctx.lineTo(pixelPeakX + 5, pixelPeakY + arrowDir * 8);
        this.ctx.fill();
        
        // คำกำกับ
        this.ctx.fillStyle = '#ffc837';
        this.ctx.fillText(`|A| = ${Math.abs(this.A)}`, pixelPeakX + 8, (pixelPeakY + pixelBaseY) / 2 + 4);
      }
    }
  }

  // อัปเดตข้อมูลการคำนวณลงในแผงข้อมูลของ UI
  updateInfo() {
    if (!this.infoPanel) return;
    
    // คำนวณหาแอมพลิจูด คาบ และเฟสชิฟต์เชิงทฤษฎี
    const amp = Math.abs(this.A);
    const period = (2 * Math.PI) / Math.abs(this.B);
    const phaseShift = -this.C / this.B;
    
    // จัดรูปคาบให้อ่านง่ายเป็นเทอมของไพน์
    const periodText = `${(2 / Math.abs(this.B)).toFixed(2)}π`;
    
    // ทิศทางการขยับเฟส
    let phaseDir = "ไม่เลื่อน (No Shift)";
    if (phaseShift > 0.0001) {
      phaseDir = `เลื่อนไปทาง ขวา ${ (phaseShift/Math.PI).toFixed(2) }π หน่วย`;
    } else if (phaseShift < -0.0001) {
      phaseDir = `เลื่อนไปทาง ซ้าย ${ Math.abs(phaseShift/Math.PI).toFixed(2) }π หน่วย`;
    }

    // ประกอบรหัสคณิตศาสตร์สำหรับสมการปัจจุบัน
    const aSign = this.A >= 0 ? '' : '-';
    const bPart = this.B === 1 ? 'x' : `${this.B}x`;
    let cPart = '';
    if (this.C > 0) {
      cPart = ` + ${(this.C/Math.PI).toFixed(2)}\\pi`;
    } else if (this.C < 0) {
      cPart = ` - ${Math.abs(this.C/Math.PI).toFixed(2)}\\pi`;
    }
    
    let dPart = '';
    if (this.D > 0) {
      dPart = ` + ${this.D}`;
    } else if (this.D < 0) {
      dPart = ` - ${Math.abs(this.D)}`;
    }

    const funcName = this.funcType === 'sin' ? '\\sin' : '\\cos';
    const equationText = `y = ${this.A.toFixed(1)} ${funcName}(${bPart}${cPart})${dPart}`;

    this.infoPanel.innerHTML = `
      <div class="visualizer-grid">
        <div class="visualizer-card span-all">
          <span class="card-label">สมการปัจจุบัน</span>
          <span id="katex-eq" class="card-value cyan-text text-katex"></span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">แอมพลิจูด (Amplitude)</span>
          <span class="card-value yellow-text">${amp.toFixed(2)}</span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">คาบ (Period)</span>
          <span class="card-value green-text">${periodText}</span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">เฟสชิฟต์ (Phase Shift)</span>
          <span class="card-value purple-text">${phaseDir}</span>
        </div>
      </div>
    `;

    // เรนเดอร์ด้วย KaTeX
    try {
      if (typeof katex !== 'undefined') {
        katex.render(equationText, document.getElementById('katex-eq'), { throwOnError: false });
      }
    } catch (e) {
      console.warn("ไม่สามารถเรียกฟังก์ชัน KaTeX ในหน้ากราฟได้:", e);
    }
  }
}

// ติดตั้ง Global
window.TrigonometricGraphExplorer = TrigonometricGraphExplorer;
