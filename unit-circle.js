// unit-circle.js
// ส่วนควบคุมแคนวาสแบบโต้ตอบสำหรับวงกลมหนึ่งหน่วย (Interactive Unit Circle)

class UnitCircleVisualizer {
  constructor(canvasId, infoPanelId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.infoPanel = document.getElementById(infoPanelId);
    
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.centerX = this.width / 2;
    this.centerY = this.height / 2;
    this.radius = Math.min(this.width, this.height) * 0.38; // กำหนดรัศมีในระดับเหมาะสม (ประมาณ 150px)
    
    this.angle = Math.PI / 6; // เริ่มต้นที่มุม 30 องศา (pi/6)
    this.isDragging = false;
    
    // รายชื่อมุมพิเศษ 16 มุมในวงกลมหนึ่งหน่วยสำหรับการ Snap และคำนวณ Exact Form
    this.specialAngles = [
      { rad: 0, deg: 0, label: "0", cos: "1", sin: "0", tan: "0" },
      { rad: Math.PI / 6, deg: 30, label: "\\frac{\\pi}{6}", cos: "\\frac{\\sqrt{3}}{2}", sin: "\\frac{1}{2}", tan: "\\frac{1}{\\sqrt{3}}" },
      { rad: Math.PI / 4, deg: 45, label: "\\frac{\\pi}{4}", cos: "\\frac{\\sqrt{2}}{2}", sin: "\\frac{\\sqrt{2}}{2}", tan: "1" },
      { rad: Math.PI / 3, deg: 60, label: "\\frac{\\pi}{3}", cos: "\\frac{1}{2}", sin: "\\frac{\\sqrt{3}}{2}", tan: "\\sqrt{3}" },
      { rad: Math.PI / 2, deg: 90, label: "\\frac{\\pi}{2}", cos: "0", sin: "1", tan: "\\text{หาค่าไม่ได้}" },
      { rad: 2 * Math.PI / 3, deg: 120, label: "\\frac{2\\pi}{3}", cos: "-\\frac{1}{2}", sin: "\\frac{\\sqrt{3}}{2}", tan: "-\\sqrt{3}" },
      { rad: 3 * Math.PI / 4, deg: 135, label: "\\frac{3\\pi}{4}", cos: "-\\frac{\\sqrt{2}}{2}", sin: "\\frac{\\sqrt{2}}{2}", tan: "-1" },
      { rad: 5 * Math.PI / 6, deg: 150, label: "\\frac{5\\pi}{6}", cos: "-\\frac{\\sqrt{3}}{2}", sin: "\\frac{1}{2}", tan: "-\\frac{1}{\\sqrt{3}}" },
      { rad: Math.PI, deg: 180, label: "\\pi", cos: "-1", sin: "0", tan: "0" },
      { rad: 7 * Math.PI / 6, deg: 210, label: "\\frac{7\\pi}{6}", cos: "-\\frac{\\sqrt{3}}{2}", sin: "-\\frac{1}{2}", tan: "\\frac{1}{\\sqrt{3}}" },
      { rad: 5 * Math.PI / 4, deg: 225, label: "\\frac{5\\pi}{4}", cos: "-\\frac{\\sqrt{2}}{2}", sin: "-\\frac{\\sqrt{2}}{2}", tan: "1" },
      { rad: 4 * Math.PI / 3, deg: 240, label: "\\frac{4\\pi}{3}", cos: "-\\frac{1}{2}", sin: "-\\frac{\\sqrt{3}}{2}", tan: "\\sqrt{3}" },
      { rad: 3 * Math.PI / 2, deg: 270, label: "\\frac{3\\pi}{2}", cos: "0", sin: "-1", tan: "\\text{หาค่าไม่ได้}" },
      { rad: 5 * Math.PI / 3, deg: 300, label: "\\frac{5\\pi}{3}", cos: "\\frac{1}{2}", sin: "-\\frac{\\sqrt{3}}{2}", tan: "-\\sqrt{3}" },
      { rad: 7 * Math.PI / 4, deg: 315, label: "\\frac{7\\pi}{4}", cos: "\\frac{\\sqrt{2}}{2}", sin: "-\\frac{\\sqrt{2}}{2}", tan: "-1" },
      { rad: 11 * Math.PI / 6, deg: 330, label: "\\frac{11\\pi}{6}", cos: "\\frac{\\sqrt{3}}{2}", sin: "-\\frac{1}{2}", tan: "-\\frac{1}{\\sqrt{3}}" }
    ];

    this.bindEvents();
    this.draw();
    this.updateInfo();
  }

  // ผูกการทำงานเมาส์และทัชสกรีนกับการลากจุดสัมผัส
  bindEvents() {
    const startDrag = (e) => {
      e.preventDefault();
      this.isDragging = true;
      this.handleDrag(e);
    };

    const doDrag = (e) => {
      if (!this.isDragging) return;
      e.preventDefault();
      this.handleDrag(e);
    };

    const stopDrag = () => {
      this.isDragging = false;
    };

    // เมาส์ปกติ
    this.canvas.addEventListener('mousedown', startDrag);
    window.addEventListener('mousemove', doDrag);
    window.addEventListener('mouseup', stopDrag);

    // ทัชสกรีนบนโทรศัพท์มือถือ
    this.canvas.addEventListener('touchstart', startDrag, { passive: false });
    window.addEventListener('touchmove', doDrag, { passive: false });
    window.addEventListener('touchend', stopDrag);
  }

  // คำนวณหาทิศทางของมุมเมื่อผู้ใช้คลิกหรือลากจุดรอบวงกลม
  handleDrag(e) {
    const rect = this.canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if (e.touches && e.touches[0]) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const mouseX = clientX - rect.left;
    const mouseY = clientY - rect.top;
    
    const dx = mouseX - this.centerX;
    // ปรับทิศแกน Y ในแคนวาสให้พุ่งขึ้นตามสมการคณิตศาสตร์
    const dy = this.centerY - mouseY; 
    
    let rawAngle = Math.atan2(dy, dx);
    
    // ปรับขอบเขตมุมให้อยู่ในช่วงบวกเสมอ: 0 ถึง 2*PI
    if (rawAngle < 0) {
      rawAngle += 2 * Math.PI;
    }
    
    this.angle = rawAngle;

    // ระบบ Snap เข้าหามุมพิเศษในรัศมีใกล้เคียง (น้อยกว่า 3 องศา) เพื่อให้ใช้งานได้ง่ายดายพรีเมียม
    const snapThreshold = 3 * Math.PI / 180;
    for (let spec of this.specialAngles) {
      let diff = Math.abs(this.angle - spec.rad);
      // รองรับคาบช่วงรอยต่อ 360 องศา และ 0 องศา
      if (spec.deg === 0 && Math.abs(this.angle - 2 * Math.PI) < snapThreshold) {
        this.angle = 0;
        break;
      }
      if (diff < snapThreshold) {
        this.angle = spec.rad;
        break;
      }
    }

    this.draw();
    this.updateInfo();
  }

  // ฟังก์ชันวาดเส้นกราฟฟิกของวงกลมหนึ่งหน่วย
  draw() {
    // ล้างหน้าจอแคนวาส
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    // ตั้งค่าแสงและเอฟเฟกต์ Glass ของกระดานวาด
    this.ctx.shadowBlur = 0;
    this.ctx.shadowColor = 'transparent';

    // 1. วาดเส้นตะแกรงกริดพื้นหลังสีจางๆ
    this.ctx.strokeStyle = '#2d334a';
    this.ctx.lineWidth = 1;
    const gridSize = this.radius / 2;
    
    // วาดกริดแนวตั้ง
    for (let x = this.centerX - this.radius; x <= this.centerX + this.radius; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, this.centerY - this.radius - 20);
      this.ctx.lineTo(x, this.centerY + this.radius + 20);
      this.ctx.stroke();
    }
    // วาดกริดแนวนอน
    for (let y = this.centerY - this.radius; y <= this.centerY + this.radius; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.centerX - this.radius - 20, y);
      this.ctx.lineTo(this.centerX + this.radius + 20, y);
      this.ctx.stroke();
    }

    // 2. วาดเส้นแกนหลัก X และ แกน Y
    this.ctx.strokeStyle = '#5f647d';
    this.ctx.lineWidth = 2;
    
    // แกน X
    this.ctx.beginPath();
    this.ctx.moveTo(15, this.centerY);
    this.ctx.lineTo(this.width - 15, this.centerY);
    this.ctx.stroke();
    
    // แกน Y
    this.ctx.beginPath();
    this.ctx.moveTo(this.centerX, 15);
    this.ctx.lineTo(this.centerX, this.height - 15);
    this.ctx.stroke();

    // เขียนกำกับปลายแกน
    this.ctx.fillStyle = '#9eafc2';
    this.ctx.font = '12px Prompt, sans-serif';
    this.ctx.fillText('X', this.width - 25, this.centerY + 16);
    this.ctx.fillText('Y', this.centerX - 16, 25);

    // 3. วาดเส้นรอบวงกลมหนึ่งหน่วย
    this.ctx.strokeStyle = 'rgba(108, 116, 255, 0.4)';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(this.centerX, this.centerY, this.radius, 0, 2 * Math.PI);
    this.ctx.stroke();

    // 4. คำนวณพิกัดปัจจุบัน
    const x = Math.cos(this.angle);
    const y = Math.sin(this.angle);
    const pointX = this.centerX + x * this.radius;
    const pointY = this.centerY - y * this.radius; // ลบเพราะในจอคอมแกน Y ทิ่มลงล่าง

    // 5. วาดรูปฉายของความยาวด้าน (Right Triangle Projections)
    // แกน X (สีแดงแทน Cosine)
    this.ctx.strokeStyle = '#ff5b79';
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(this.centerX, this.centerY);
    this.ctx.lineTo(pointX, this.centerY);
    this.ctx.stroke();

    // แกน Y (สีเขียวแทน Sine)
    this.ctx.strokeStyle = '#2bd97b';
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(pointX, this.centerY);
    this.ctx.lineTo(pointX, pointY);
    this.ctx.stroke();

    // 6. วาดเส้นรัศมีสีทองส่องสว่าง (Hypotenuse)
    this.ctx.strokeStyle = '#ffc837';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(this.centerX, this.centerY);
    this.ctx.lineTo(pointX, pointY);
    this.ctx.stroke();

    // 7. วาดส่วนโค้งแสดงมุม (Angle Arc)
    this.ctx.strokeStyle = 'rgba(255, 200, 55, 0.6)';
    this.ctx.lineWidth = 2.5;
    this.ctx.beginPath();
    // วาดทวนเข็มนาฬิกา ยึดแกน Y แบบจอคอมพิวเตอร์
    this.ctx.arc(this.centerX, this.centerY, 35, 0, -this.angle, true);
    this.ctx.stroke();

    // 8. จุดควบคุมลากสัมผัสปลายเข็ม (Interactive Node Dot)
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = 'rgba(255, 200, 55, 0.8)';
    this.ctx.fillStyle = '#ffc837';
    this.ctx.beginPath();
    this.ctx.arc(pointX, pointY, 8, 0, 2 * Math.PI);
    this.ctx.fill();
    
    // ล้าง Shadow
    this.ctx.shadowBlur = 0;
    
    // วาดวงกลมวงแหวนล้อมจุดสัมผัสอีกชั้นเพื่อความสวยงามพรีเมียม
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(pointX, pointY, 11, 0, 2 * Math.PI);
    this.ctx.stroke();
  }

  // แปลงมุมเรเดียนให้เป็นข้อความคณิตศาสตร์ Fraction ของ PI ที่สั้นที่สุด
  getFractionalRadian(rad) {
    // หาค่าว่าตรงกับมุมพิเศษตัวไหนหรือไม่
    for (let spec of this.specialAngles) {
      if (Math.abs(rad - spec.rad) < 0.001) {
        return spec.label;
      }
    }
    // หากไม่ตรงเลยให้คำนวณเป็นทศนิยมตามปกติคูณด้วย pi
    const frac = rad / Math.PI;
    return `${frac.toFixed(3)}\\pi`;
  }

  // ดึงค่าผลลัพธ์ Exact Form เมื่ออยู่ในมุมพิเศษ
  getExactValues(rad) {
    for (let spec of this.specialAngles) {
      if (Math.abs(rad - spec.rad) < 0.001) {
        return spec;
      }
    }
    // หากไม่ตรงกับ 16 มุมหลัก ให้หาค่าทศนิยมธรรมดา
    const cVal = Math.cos(rad).toFixed(4);
    const sVal = Math.sin(rad).toFixed(4);
    // ตรวจสอบค่าแทนเจนต์
    let tVal = Math.tan(rad).toFixed(4);
    if (Math.abs(Math.cos(rad)) < 0.0001) {
      tVal = "\\text{หาค่าไม่ได้}";
    }
    return {
      cos: cVal,
      sin: sVal,
      tan: tVal
    };
  }

  // อัปเดตแผงแสดงตัวเลขคณิตศาสตร์ด้วยรูปแบบ KaTeX
  updateInfo() {
    if (!this.infoPanel) return;
    
    const deg = Math.round(this.angle * 180 / Math.PI);
    const radText = this.getFractionalRadian(this.angle);
    const exacts = this.getExactValues(this.angle);
    
    // คำนวณควอดรันต์
    let quadrant = "Q1";
    if (deg > 90 && deg <= 180) quadrant = "Q2";
    else if (deg > 180 && deg <= 270) quadrant = "Q3";
    else if (deg > 270 && deg < 360) quadrant = "Q4";
    else if (deg === 90 || deg === 270 || deg === 0 || deg === 180 || deg === 360) quadrant = "จุดเส้นแกน (On Axis)";

    // เรนเดอร์สูตร KaTeX เข้าในแผงควบคุม
    this.infoPanel.innerHTML = `
      <div class="visualizer-grid">
        <div class="visualizer-card">
          <span class="card-label">ขนาดมุม (องศา)</span>
          <span class="card-value yellow-text">${deg}°</span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">ขนาดมุม (เรเดียน)</span>
          <span id="katex-rad" class="card-value text-katex"></span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">ตำแหน่งควอดรันต์</span>
          <span class="card-value cyan-text font-bold">${quadrant}</span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">ค่า Cosine (แกน X - สีแดง)</span>
          <span id="katex-cos" class="card-value red-text text-katex"></span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">ค่า Sine (แกน Y - สีเขียว)</span>
          <span id="katex-sin" class="card-value green-text text-katex"></span>
        </div>
        <div class="visualizer-card">
          <span class="card-label">ค่า Tangent (Y/X)</span>
          <span id="katex-tan" class="card-value purple-text text-katex"></span>
        </div>
      </div>
    `;

    // ใช้ไลบรารี KaTeX ในการวาดสูตรลงไป
    try {
      if (typeof katex !== 'undefined') {
        katex.render(`\\theta = ${radText}`, document.getElementById('katex-rad'), { throwOnError: false });
        katex.render(`\\cos\\theta = x = ${exacts.cos}`, document.getElementById('katex-cos'), { throwOnError: false });
        katex.render(`\\sin\\theta = y = ${exacts.sin}`, document.getElementById('katex-sin'), { throwOnError: false });
        katex.render(`\\tan\\theta = \\frac{y}{x} = ${exacts.tan}`, document.getElementById('katex-tan'), { throwOnError: false });
      }
    } catch (e) {
      console.warn("ไม่สามารถเรียกฟังก์ชัน KaTeX ได้ในขณะนี้:", e);
    }
  }
}

// ติดตั้งบนขอบเขตส่วนกลางเพื่อให้เรียกใช้ได้จากทุกที่
window.UnitCircleVisualizer = UnitCircleVisualizer;
