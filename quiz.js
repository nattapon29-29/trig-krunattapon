// quiz.js
// ระบบชุดเครื่องมือทดสอบความรู้หลังเรียน (Topic 12: 30-Question Quiz Engine)

class TrigonometryQuizEngine {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.questions = this.getQuizQuestions();
    
    // สถานะจำลองสำหรับควบคุมระบบทำข้อสอบ
    this.studentName = "";
    this.studentClass = "";
    this.currentQuestionIndex = 0;
    this.selectedAnswers = new Array(30).fill(null); // เก็บคำตอบที่เลือก (0 = ก, 1 = ข, 2 = ค, 3 = ง)
    this.flaggedQuestions = new Array(30).fill(false); // ปักธงทบทวนภายหลัง
    this.quizState = 'register'; // 'register', 'testing', 'survey', 'result'
    
    this.timerSeconds = 60 * 60; // 60 นาที = 3600 วินาที
    this.timerInterval = null;
    
    this.isRetryingIncorrect = false; // สถานะการทำซ้ำข้อผิดพลาด
    this.incorrectIndexesToRetry = []; // ดัชนีข้อสอบที่ทำผิดสำหรับนำมาทำซ้ำ
    this.retrySelectedAnswers = []; // คำตอบที่เลือกในการสอบซ้ำ

    this.render();
  }

  // ฐานข้อมูลข้อสอบ 30 ข้อ ครอบคลุม 11 หัวข้อการเรียนพร้อมเฉลยละเอียด
  getQuizQuestions() {
    return [
      // หัวข้อ 1-2: 3 ข้อ
      {
        id: 1,
        topicId: 1,
        topicName: "หัวข้อที่ 1: ทบทวนอัตราส่วนตรีโกณมิติ",
        difficulty: 1, // ง่าย
        question: "ถ้า $\\sin \\theta = 3/5$ และมุม $\\theta$ ตกอยู่ในควอดรันต์ที่ 1 แล้ว ค่าของ $\\cos \\theta$ มีค่าเท่าใด?",
        options: ["ก. $4/5$", "ข. $3/4$", "ค. $5/4$", "ง. $5/3$"],
        answer: 0,
        solution: "เนื่องจาก $\\sin^2 \\theta + \\cos^2 \\theta = 1$ จะได้ $\\cos^2 \\theta = 1 - \\sin^2 \\theta = 1 - (3/5)^2 = 1 - 9/25 = 16/25$ ดังนั้น $\\cos \\theta = \\pm 4/5$ และเนื่องจากโจทย์ระบุว่า $\\theta$ อยู่ในควอดรันต์ที่ 1 ค่าโคไซน์จึงต้องเป็นบวกเท่านั้น คือ $4/5$ (หรือคำนวณจากสามเหลี่ยมมุมฉากที่มีอัตราส่วนความยาวด้าน 3:4:5)"
      },
      {
        id: 2,
        topicId: 2,
        topicName: "หัวข้อที่ 2: วงกลมหนึ่งหน่วย",
        difficulty: 2, // ปานกลาง
        question: "พิกัด $(x, y)$ ของจุดปลายส่วนโค้งที่ทำมุม $\\theta = 5\\pi/4$ เรเดียนบนวงกลมหนึ่งหน่วย ตรงกับข้อใด?",
        options: [
          "ก. $\\left(\\frac{\\sqrt{2}}{2}, \\frac{\\sqrt{2}}{2}\\right)$",
          "ข. $\\left(-\\frac{\\sqrt{2}}{2}, -\\frac{\\sqrt{2}}{2}\\right)$",
          "ค. $\\left(-\\frac{\\sqrt{2}}{2}, \\frac{\\sqrt{2}}{2}\\right)$",
          "ง. $\\left(\\frac{\\sqrt{2}}{2}, -\\frac{\\sqrt{2}}{2}\\right)$"
        ],
        answer: 1,
        solution: "มุม $\\theta = 5\\pi/4$ เรเดียน เท่ากับ $225^\\circ$ ตกอยู่ในจตุภาค (ควอดรันต์) ที่ 3 ซึ่งทำให้พิกัด $x$ และ $y$ มีเครื่องหมายติดลบทั้งคู่ ค่าพิกัดมุมอ้างอิงเทียบแกน $X$ คือ $\\theta_R = 5\\pi/4 - \\pi = \\pi/4$ ($45^\\circ$) ส่งผลให้ $(x, y) = (\\cos \\theta, \\sin \\theta) = (-\\cos(\\pi/4), -\\sin(\\pi/4)) = (-\\sqrt{2}/2, -\\sqrt{2}/2)$"
      },
      {
        id: 3,
        topicId: 2,
        topicName: "หัวข้อที่ 2: วงกลมหนึ่งหน่วย",
        difficulty: 2, // ปานกลาง
        question: "ถ้าพิกัด $(x, y)$ บนวงกลมหนึ่งหน่วยเป็น $\\left(-\\frac{\\sqrt{3}}{2}, \\frac{1}{2}\\right)$ แล้ว มุม $\\theta$ (เมื่อ $0 \\le \\theta < 2\\pi$) จะมีค่าเท่าใดในหน่วยเรเดียน?",
        options: ["ก. $\\frac{\\pi}{6}$", "ข. $\\frac{5\\pi}{6}$", "ค. $\\frac{7\\pi}{6}$", "ง. $\\frac{11\\pi}{6}$"],
        answer: 1,
        solution: "พิกัดมีเครื่องหมาย $(-, +)$ แสดงว่ามุมอยู่ในควอดรันต์ที่ 2 ค่าแกน $Y$ คือ $\\sin \\theta = 1/2$ เราทราบว่ามุมแหลมอ้างอิงที่ให้ไซน์เป็น $1/2$ คือ $\\pi/6$ ($30^\\circ$) ดังนั้น มุมในควอดรันต์ที่ 2 คือ $\\theta = \\pi - \\pi/6 = 5\\pi/6$ เรเดียน ($150^\\circ$)"
      },
      
      // หัวข้อ 3-4: 3 ข้อ
      {
        id: 4,
        topicId: 3,
        topicName: "หัวข้อที่ 3: ฟังก์ชันไซน์และโคไซน์",
        difficulty: 1, // ง่าย
        question: "ค่าสูงสุด (Maximum Value) ของฟังก์ชัน $y = 4 - 3\\sin(2x)$ มีค่าเท่ากับเท่าใด?",
        options: ["ก. $1$", "ข. $4$", "ค. $7$", "ง. $10$"],
        answer: 2,
        solution: "เนื่องจากขอบเขตเรนจ์ของฟังก์ชันไซน์ปกติถูกจำกัดอยู่ที่ $-1 \\le \\sin(2x) \\le 1$ เสมอ เพื่อหาค่าสูงสุดของฟังก์ชัน $y$: เมื่อ $\\sin(2x) = -1$ (ค่าต่ำสุดของไซน์) จะทำให้ค่าลบข้างหน้าเปลี่ยนเป็นบวก: $y = 4 - 3(-1) = 4 + 3 = 7$ ซึ่งเป็นผลลัพธ์ที่สูงที่สุดที่เป็นไปได้"
      },
      {
        id: 5,
        topicId: 4,
        topicName: "หัวข้อที่ 4: ฟังก์ชันตรีโกณมิติอื่นๆ",
        difficulty: 2, // ปานกลาง
        question: "โดเมน (Domain) ของฟังก์ชัน $y = \\tan x$ คือเซตใดในระบบจำนวนจริง (กำหนดให้ $n \\in \\mathbb{Z}$)?",
        options: [
          "ก. $\\mathbb{R}$",
          "ข. $\\mathbb{R} \\setminus \\{n\\pi\\}$",
          "ค. $\\mathbb{R} \\setminus \\left\\{n\\pi + \\frac{\\pi}{2}\\right\\}$",
          "ง. $[-1, 1]$"
        ],
        answer: 2,
        solution: "เนื่องจากนิยาม $\\tan x = \\frac{\\sin x}{\\cos x}$ ฟังก์ชันนี้จะไม่นิยามเมื่อตัวส่วนมีค่าเป็นศูนย์นั่นคือ $\\cos x = 0$ ซึ่ง $\\cos x = 0$ จะเกิดขึ้นเมื่อมุมมีขนาดเป็น $90^\\circ, 270^\\circ, \\dots$ หรือเขียนในรูปเรเดียนคือ $x = n\\pi + \\pi/2$ โดเมนจึงเป็นจำนวนจริงยกเว้นค่าในกลุ่มดังกล่าว"
      },
      {
        id: 6,
        topicId: 3,
        topicName: "หัวข้อที่ 3: ฟังก์ชันไซน์และโคไซน์",
        difficulty: 2, // ปานกลาง
        question: "ถ้า $\\sin \\theta - \\cos \\theta = \\frac{1}{5}$ และมุม $\\theta$ อยู่ในควอดรันต์ที่ 1 จงหาค่าของ $\\sin \\theta \\cdot \\cos \\theta$?",
        options: ["ก. $\\frac{12}{25}$", "ข. $\\frac{6}{25}$", "ค. $\\frac{3}{25}$", "ง. $\\frac{24}{25}$"],
        answer: 0,
        solution: "ยกกำลังสองทั้งสองข้างของสมการ: $(\\sin \\theta - \\cos \\theta)^2 = (1/5)^2 \\implies \\sin^2 \\theta - 2\\sin \\theta \\cos \\theta + \\cos^2 \\theta = 1/25$ แทนเอกลักษณ์ $\\sin^2 \\theta + \\cos^2 \\theta = 1$ จะได้: $1 - 2\\sin \\theta \\cos \\theta = 1/25 \\implies 2\\sin \\theta \\cos \\theta = 1 - 1/25 = 24/25$ ดังนั้น $\\sin \\theta \\cos \\theta = 12/25$"
      },

      // หัวข้อ 5-6: 4 ข้อ
      {
        id: 7,
        topicId: 5,
        topicName: "หัวข้อที่ 5: ฟังก์ชันตรีโกณมิติของมุม",
        difficulty: 1, // ง่าย
        question: "ค่าของ $\\sin(150^\\circ)$ มีค่าเท่ากับข้อใด?",
        options: ["ก. $\\frac{1}{2}$", "ข. $-\\frac{1}{2}$", "ค. $\\frac{\\sqrt{3}}{2}$", "ง. $-\\frac{\\sqrt{3}}{2}$"],
        answer: 0,
        solution: "มุม $150^\\circ$ อยู่ในควอดรันต์ที่ 2 ซึ่งค่า $\\sin$ เป็นบวก มุมอ้างอิงเทียบแกน $X$ คือ $\\theta_R = 180^\\circ - 150^\\circ = 30^\\circ$ ดังนั้น $\\sin(150^\\circ) = +\\sin(30^\\circ) = 1/2$"
      },
      {
        id: 8,
        topicId: 6,
        topicName: "หัวข้อที่ 6: กราฟของฟังก์ชันตรีโกณมิติ",
        difficulty: 2, // ปานกลาง
        question: "คาบ (Period) ของสมการกราฟ $y = 3\\cos\\left(2x - \\frac{\\pi}{4}\\right)$ มีความยาวกี่เรเดียน?",
        options: ["ก. $2\\pi$", "ข. $\\pi$", "ค. $\\frac{\\pi}{2}$", "ง. $4\\pi$"],
        answer: 1,
        solution: "จากสมการรูปทั่วไป $y = A\\cos(Bx + C) + D$ จะได้ตัวคูณความกว้างของมุมคือ $B = 2$ สูตรหาคาบของฟังก์ชันโคไซน์คือ $\\text{Period} = \\frac{2\\pi}{|B|}$ ดังนั้น คาบจึงเท่ากับ $\\frac{2\\pi}{2} = \\pi$ เรเดียน"
      },
      {
        id: 9,
        topicId: 5,
        topicName: "หัวข้อที่ 5: ฟังก์ชันตรีโกณมิติของมุม",
        difficulty: 2, // ปานกลาง
        question: "จงหาค่าของ $\\cos(300^\\circ) + \\tan(225^\\circ)$?",
        options: ["ก. $\\frac{1}{2}$", "ข. $\\frac{3}{2}$", "ค. $-\\frac{1}{2}$", "ง. $\\sqrt{3}$"],
        answer: 1,
        solution: "หาค่าตรีโกณทีละพจน์: 1) $\\cos(300^\\circ)$ มุมอยู่ใน Q4 (ค่า cos เป็นบวก) มุมอ้างอิงเทียบแกน $X$ คือ $360^\\circ - 300^\\circ = 60^\\circ \\implies \\cos(300^\\circ) = +\\cos(60^\\circ) = 1/2$ 2) $\\tan(225^\\circ)$ มุมอยู่ใน Q3 (ค่า tan เป็นบวก) มุมอ้างอิงคือ $225^\\circ - 180^\\circ = 45^\\circ \\implies \\tan(225^\\circ) = +\\tan(45^\\circ) = 1$ นำมารวมกันจะได้ $1/2 + 1 = 3/2$"
      },
      {
        id: 10,
        topicId: 6,
        topicName: "หัวข้อที่ 6: กราฟของฟังก์ชันตรีโกณมิติ",
        difficulty: 3, // ยาก
        question: "กราฟของฟังก์ชันคลื่นหนึ่งมีค่าสูงสุดเท่ากับ $5$ ค่าต่ำสุดเท่ากับ $-1$ และมีคาบยาวกี่ $\\pi$ เรเดียนพอดี ถ้าคาบยาวเท่ากับ $\\pi$ เรเดียน สมการกราฟในข้อใดที่เป็นไปได้?",
        options: [
          "ก. $y = 3\\sin(2x) + 2$",
          "ข. $y = 2\\sin(2x) + 3$",
          "ค. $y = 3\\sin(x) + 2$",
          "ง. $y = 6\\sin(2x) - 1$"
        ],
        answer: 0,
        solution: "1) แอมพลิจูด $A$ หาจากครึ่งหนึ่งของผลต่างสูงสุดและต่ำสุด: $|A| = \\frac{y_{\\max} - y_{\\min}}{2} = \\frac{5 - (-1)}{2} = 3$ 2) การเลื่อนแนวดิ่ง $D$ หาจากค่ากลางสมมาตร: $D = \\frac{y_{\\max} + y_{\\min}}{2} = \\frac{5 + (-1)}{2} = 2$ 3) คาบยาว $\\pi$ เรเดียน: จากสูตร $\\text{คาบ} = \\frac{2\\pi}{B} \\implies \\pi = \\frac{2\\pi}{B} \\implies B = 2$ นำตัวแปร $A=3, B=2, D=2$ ประกอบร่างในรูปทั่วไป จะได้ $y = 3\\sin(2x) + 2$"
      },

      // หัวข้อ 7: 4 ข้อ
      {
        id: 11,
        topicId: 7,
        topicName: "หัวข้อที่ 7: ฟังก์ชันตรีโกณมิติของผลบวกและผลต่าง",
        difficulty: 1, // ง่าย
        question: "ค่าของ $\\sin(15^\\circ) \\cos(15^\\circ)$ มีค่าตรงกับข้อใด?",
        options: ["ก. $\\frac{1}{4}$", "ข. $\\frac{1}{2}$", "ค. $\\frac{\\sqrt{3}}{4}$", "ง. $\\frac{\\sqrt{2}}{4}$"],
        answer: 0,
        solution: "ใช้สูตรมุมสองเท่าข้อนิยามไซน์ย้อนกลับ: จาก $\\sin 2A = 2\\sin A \\cos A \\implies \\sin A \\cos A = \\frac{\\sin 2A}{2}$ แทนค่า $A = 15^\\circ$ จะได้: $\\sin 15^\\circ \\cos 15^\\circ = \\frac{\\sin(30^\\circ)}{2} = \\frac{1/2}{2} = \\frac{1}{4}$"
      },
      {
        id: 12,
        topicId: 7,
        topicName: "หัวข้อที่ 7: ฟังก์ชันตรีโกณมิติของผลบวกและผลต่าง",
        difficulty: 2, // ปานกลาง
        question: "กำหนดให้ $\\cos A = 3/5$ และมุม $A$ ตกอยู่ในควอดรันต์ที่ 4 ค่าของ $\\cos\\left(A - \\frac{\\pi}{3}\\right)$ มีค่าเท่าใด?",
        options: [
          "ก. $\\frac{3 - 4\\sqrt{3}}{10}$",
          "ข. $\\frac{3 + 4\\sqrt{3}}{10}$",
          "ค. $\\frac{4 - 3\\sqrt{3}}{10}$",
          "ง. $\\frac{4 + 3\\sqrt{3}}{10}$"
        ],
        answer: 0,
        solution: "1) ใน Q4 ค่า $\\sin$ เป็นลบ จาก $\\cos A = 3/5$ จะได้ $\\sin A = -4/5$ 2) ใช้สูตรโคไซน์ผลต่างมุม: $\\cos(A - B) = \\cos A \\cos B + \\sin A \\sin B$ แทนค่า $B = \\pi/3$ ($60^\\circ$): $\\cos(A - \\pi/3) = \\cos A \\cos(\\pi/3) + \\sin A \\sin(\\pi/3) = \\left(\\frac{3}{5}\\right)\\left(\\frac{1}{2}\\right) + \\left(-\\frac{4}{5}\\right)\\left(\\frac{\\sqrt{3}}{2}\\right) = \\frac{3}{10} - \\frac{4\\sqrt{3}}{10} = \\frac{3 - 4\\sqrt{3}}{10}$"
      },
      {
        id: 13,
        topicId: 7,
        topicName: "หัวข้อที่ 7: ฟังก์ชันตรีโกณมิติของผลบวกและผลต่าง",
        difficulty: 2, // ปานกลาง
        question: "ค่าจริงของ $\\cos(75^\\circ)$ มีค่าตรงกับข้อใด?",
        options: [
          "ก. $\\frac{\\sqrt{6} - \\sqrt{2}}{4}$",
          "ข. $\\frac{\\sqrt{6} + \\sqrt{2}}{4}$",
          "ค. $\\frac{\\sqrt{3} - 1}{4}$",
          "ง. $\\frac{\\sqrt{2} - 1}{2}$"
        ],
        answer: 0,
        solution: "ปรับมุม $75^\\circ = 45^\\circ + 30^\\circ$ แล้วใช้สูตรผลรวมโคไซน์: $\\cos(45^\\circ + 30^\\circ) = \\cos 45^\\circ \\cos 30^\\circ - \\sin 45^\\circ \\sin 30^\\circ = \\left(\\frac{\\sqrt{2}}{2}\\right)\\left(\\frac{\\sqrt{3}}{2}\\right) - \\left(\\frac{\\sqrt{2}}{2}\\right)\\left(\\frac{1}{2}\\right) = \\frac{\\sqrt{6} - \\sqrt{2}}{4}$"
      },
      {
        id: 14,
        topicId: 7,
        topicName: "หัวข้อที่ 7: ฟังก์ชันตรีโกณมิติของผลบวกและผลต่าง",
        difficulty: 3, // ยาก
        question: "กำหนดให้ $\\tan \\theta = 2$ ค่าของ $\\cos 2\\theta$ เท่ากับเท่าใด?",
        options: ["ก. $-\\frac{3}{5}$", "ข. $\\frac{3}{5}$", "ค. $-\\frac{4}{5}$", "ง. $\\frac{4}{5}$"],
        answer: 0,
        solution: "ใช้สูตรเปลี่ยนมุมสองเท่าของโคไซน์ให้อยู่ในรูปแทนเจนต์: $\\cos 2\\theta = \\frac{1 - \\tan^2 \\theta}{1 + \\tan^2 \\theta}$ แทนค่า $\\tan \\theta = 2$ ลงไป: $\\cos 2\\theta = \\frac{1 - 2^2}{1 + 2^2} = \\frac{1 - 4}{1 + 4} = -\\frac{3}{5}$"
      },

      // หัวข้อ 8-9: 5 ข้อ
      {
        id: 15,
        topicId: 8,
        topicName: "หัวข้อที่ 8: ตัวผกผันของฟังก์ชันตรีโกณมิติ",
        difficulty: 1, // ง่าย
        question: "ค่าของมุม $\\arcsin\\left(-\\frac{\\sqrt{3}}{2}\\right)$ ในหน่วยเรเดียนเท่ากับข้อใด?",
        options: ["ก. $-\\frac{\\pi}{3}$", "ข. $-\\frac{\\pi}{6}$", "ค. $\\frac{2\\pi}{3}$", "ง. $\\frac{5\\pi}{3}$"],
        answer: 0,
        solution: "เรนจ์จำกัดของฟังก์ชันอาร์คไซน์กักตัวอยู่ในช่วงปิด $[-\\pi/2, \\pi/2]$ ดังนั้นมุมที่ให้ค่า $\\sin \\theta = -\\sqrt{3}/2$ ในขอบเขตนี้คือ $-\\pi/3$ (มุม $-60^\\circ$)"
      },
      {
        id: 16,
        topicId: 8,
        topicName: "หัวข้อที่ 8: ตัวผกผันของฟังก์ชันตรีโกณมิติ",
        difficulty: 1, // ง่าย
        question: "ค่าของ $\\arctan(1) + \\arccos(1)$ เท่ากับข้อใด?",
        options: ["ก. $\\frac{\\pi}{4}$", "ข. $\\frac{\\pi}{2}$", "ค. $\\frac{3\\pi}{4}$", "ง. $0$"],
        answer: 0,
        solution: "หาคำตอบทีละพจน์: 1) $\\arctan(1)$ คือมุมในช่วง $(-\\pi/2, \\pi/2)$ ที่ให้ค่า $\\tan = 1 \\implies \\pi/4$ 2) $\\arccos(1)$ คือมุมในช่วง $[0, \\pi]$ ที่ให้ค่า $\\cos = 1 \\implies 0$ นำมารวมกันจะได้ $\\pi/4 + 0 = \\pi/4$"
      },
      {
        id: 17,
        topicId: 9,
        topicName: "หัวข้อที่ 9: เอกลักษณ์และสมการตรีโกณมิติ",
        difficulty: 2, // ปานกลาง
        question: "รูปอย่างง่ายของนิพจน์คณิตศาสตร์ $(\\csc x - \\cot x)(\\csc x + \\cot x)$ มีค่าเท่ากับเท่าใด?",
        options: ["ก. $1$", "ข. $0$", "ค. $\\sin^2 x$", "ง. $\\sec^2 x$"],
        answer: 0,
        solution: "1) กระจายกำลังสองสมบูรณ์แบบผลต่างกำลังสอง: $(\\csc x - \\cot x)(\\csc x + \\cot x) = \\csc^2 x - \\cot^2 x$ 2) จากเอกลักษณ์พีทาโกรัสหลักข้อย่อย: $1 + \\cot^2 x = \\csc^2 x$ ย้ายข้างจะได้ $\\csc^2 x - \\cot^2 x = 1$"
      },
      {
        id: 18,
        topicId: 9,
        topicName: "หัวข้อที่ 9: เอกลักษณ์และสมการตรีโกณมิติ",
        difficulty: 2, // ปานกลาง
        question: "เซตคำตอบของสมการ $\\sin x = -\\frac{1}{2}$ ในช่วง $[0, 2\\pi]$ คือข้อใด?",
        options: [
          "ก. $\\left\\{\\frac{7\\pi}{6}, \\frac{11\\pi}{6}\\right\\}$",
          "ข. $\\left\\{\\frac{5\\pi}{6}, \\frac{7\\pi}{6}\\right\\}$",
          "ค. $\\left\\{\\frac{\\pi}{6}, \\frac{11\\pi}{6}\\right\\}$",
          "ง. $\\left\\{\\frac{2\\pi}{3}, \\frac{4\\pi}{3}\\right\\}$"
        ],
        answer: 0,
        solution: "ค่าไซน์เป็นลบในควอดรันต์ที่ 3 และ 4 มุมแหลมอ้างอิงคือ $\\pi/6$ ($30^\\circ$) 1) คำตอบใน Q3 คือ $\\pi + \\pi/6 = 7\\pi/6$ 2) คำตอบใน Q4 คือ $2\\pi - \\pi/6 = 11\\pi/6$ ดังนั้นเซตคำตอบคือ $\\left\\{7\\pi/6, 11\\pi/6\\right\\}$"
      },
      {
        id: 19,
        topicId: 9,
        topicName: "หัวข้อที่ 9: เอกลักษณ์และสมการตรีโกณมิติ",
        difficulty: 3, // ยาก
        question: "เซตคำตอบทั่วไป (General Solution) ของสมการตรีโกณมิติ $2\\cos^2 x - \\cos x - 1 = 0$ (เมื่อ $n \\in \\mathbb{Z}$) ตรงกับข้อใด?",
        options: [
          "ก. $\\{2n\\pi\\} \\cup \\left\\{\\pm\\frac{2\\pi}{3} + 2n\\pi\\right\\}$",
          "ข. $\\{n\\pi\\} \\cup \\left\\{\\pm\\frac{\\pi}{3} + 2n\\pi\\right\\}$",
          "ค. $\\{2n\\pi\\} \\cup \\left\\{\\pm\\frac{\\pi}{6} + 2n\\pi\\right\\}$",
          "ง. $\\{n\\pi\\} \\cup \\left\\{\\pm\\frac{2\\pi}{3} + n\\pi\\right\\}$"
        ],
        answer: 0,
        solution: "1) แยกตัวประกอบพหุนาม: $(2\\cos x + 1)(\\cos x - 1) = 0 \\implies \\cos x = 1$ หรือ $\\cos x = -1/2$ 2) สำหรับ $\\cos x = 1 \\implies$ ได้มุมคำตอบคือ $x = 0, 2\\pi, 4\\pi, \\dots \\implies x = 2n\\pi$ 3) สำหรับ $\\cos x = -1/2 \\implies$ ได้มุมหลักแรกคือ $\\pm 2\\pi/3$ นำมาต่อฟอร์มทั่วไปจะได้ $x = \\pm 2\\pi/3 + 2n\\pi$ สรุปรวมสองฝั่งได้คำตอบตรงกับข้อ ก."
      },

      // หัวข้อ 10: 4 ข้อ
      {
        id: 20,
        topicId: 10,
        topicName: "หัวข้อที่ 10: กฎของไซน์และกฎของโคไซน์",
        difficulty: 1, // ง่าย
        question: "ในสามเหลี่ยม $ABC$ หากมุม $A = 30^\\circ$, มุม $C = 105^\\circ$ และด้าน $b = 4$ หน่วย จงหาขนาดของมุม $B$?",
        options: ["ก. $45^circ$", "ข. $60^\\circ$", "ค. $30^\\circ$", "ง. $90^\\circ$"],
        answer: 0,
        solution: "ผลรวมมุมภายในรูปสามเหลี่ยมใด ๆ รวมกันต้องได้ $180^\\circ$ เสมอ ดังนั้น มุม $B = 180^\\circ - (A + C) = 180^\\circ - (30^\\circ + 105^\\circ) = 180^\\circ - 135^\\circ = 45^\\circ$"
      },
      {
        id: 21,
        topicId: 10,
        topicName: "หัวข้อที่ 10: กฎของไซน์และกฎของโคไซน์",
        difficulty: 2, // ปานกลาง
        question: "ในสามเหลี่ยม $ABC$ ถ้าความยาวด้าน $a = 5$ หน่วย ด้าน $b = 8$ หน่วย และมีมุมระหว่างกลาง $C = 60^\\circ$ พื้นที่ของสามเหลี่ยม $ABC$ มีขนาดกี่ตารางหน่วย?",
        options: ["ก. $10\\sqrt{3}$", "ข. $20\\sqrt{3}$", "ค. $10$", "ง. $20$"],
        answer: 0,
        solution: "สูตรพื้นที่สามเหลี่ยมจากกฎของไซน์: $\\text{พื้นที่} = \\frac{1}{2}ab\\sin C$ แทนค่าลงไป: $\\text{พื้นที่} = \\frac{1}{2}(5)(8)\\sin(60^\\circ) = 20 \\cdot \\frac{\\sqrt{3}}{2} = 10\\sqrt{3}$ ตารางหน่วย"
      },
      {
        id: 22,
        topicId: 10,
        topicName: "หัวข้อที่ 10: กฎของไซน์และกฎของโคไซน์",
        difficulty: 2, // ปานกลาง
        question: "สามเหลี่ยม $ABC$ มีความยาวด้านทั้งสามด้านคือ $a = 3$, $b = 5$, $c = 7$ จงหาค่าของ $\\cos C$?",
        options: ["ก. $-\\frac{1}{2}$", "ข. $\\frac{1}{2}$", "ค. $\\frac{\\sqrt{3}}{2}$", "ง. $-\\frac{\\sqrt{3}}{2}$"],
        answer: 0,
        solution: "ใช้กฎของโคไซน์สำหรับมุม $C$: $c^2 = a^2 + b^2 - 2ab\\cos C \\implies 7^2 = 3^2 + 5^2 - 2(3)(5)\\cos C \\implies 49 = 9 + 25 - 30\\cos C \\implies 49 = 34 - 30\\cos C \\implies 30\\cos C = 34 - 49 = -15$ ดังน้ัน $\\cos C = -15/30 = -1/2$"
      },
      {
        id: 23,
        topicId: 10,
        topicName: "หัวข้อที่ 10: กฎของไซน์และกฎของโคไซน์",
        difficulty: 3, // ยาก
        question: "ในสามเหลี่ยม $ABC$ มีด้าน $a = 7$, $b = 5$, และ $c = 3$ ขนาดของมุม $A$ มีค่ากี่องศา?",
        options: ["ก. $120^\\circ$", "ข. $60^\\circ$", "ค. $150^\\circ$", "ง. $45^\\circ$"],
        answer: 0,
        solution: "ใช้กฎของโคไซน์สำหรับมุม $A$: $a^2 = b^2 + c^2 - 2bc\\cos A \\implies 7^2 = 5^2 + 3^2 - 2(5)(3)\\cos A \\implies 49 = 25 + 9 - 30\\cos A \\implies 49 = 34 - 30\\cos A \\implies 30\\cos A = 34 - 49 = -15 \\implies \\cos A = -1/2$ เนื่องจากเป็นมุมภายในสามเหลี่ยม ค่าโคไซน์ติดลบมุมจึงกว้าง $180^\\circ - 60^\\circ = 120^\\circ$"
      },

      // หัวข้อ 11: 4 ข้อ
      {
        id: 24,
        topicId: 11,
        topicName: "หัวข้อที่ 11: การหาระยะทางและความสูง",
        difficulty: 1, // ง่าย
        question: "เสาธงตึกแห่งหนึ่งสูง $10$ เมตร นักเรียนคนหนึ่งยืนอยู่บนดินระนาบราบมองขึ้นไปเห็นยอดเสาธงด้วยมุมเงย $45^\\circ$ นักเรียนคนนี้ยืนห่างจากโคนตึกกี่เมตร?",
        options: ["ก. $10$ เมตร", "ข. $10\\sqrt{3}$ เมตร", "ค. $5\\sqrt{2}$ เมตร", "ง. $20$ เมตร"],
        answer: 0,
        solution: "วาดสามเหลี่ยมมุมฉาก มีส่วนสูงเสา $= 10$ เมตร (ด้านข้าม) และระยะห่างนักเรียน $= x$ เมตร (ด้านชิด) จาก $\\tan 45^\\circ = \\frac{\\text{ข้าม}}{\\text{ชิด}} \\implies 1 = \\frac{10}{x} \\implies x = 10$ เมตร"
      },
      {
        id: 25,
        topicId: 11,
        topicName: "หัวข้อที่ 11: การหาระยะทางและความสูง",
        difficulty: 2, // ปานกลาง
        question: "ผู้สังเกตการณ์บนหอประภาคารแห่งหนึ่งซึ่งตั้งอยู่บนหน้าผาสูง $80$ เมตร มองลงมาเห็นเรือในทะเลด้วยมุมก้ม $30^\\circ$ เรือลำนี้จอดอยู่ห่างจากฐานหน้าผากี่เมตร?",
        options: ["ก. $80\\sqrt{3}$ เมตร", "ข. $\\frac{80}{\\sqrt{3}}$ เมตร", "ค. $80$ เมตร", "ง. $160$ เมตร"],
        answer: 0,
        solution: "มุมแย้งทำให้มุมเงยจากเรือหาประภาคารสูงเท่ากับมุมก้มคือ $30^\\circ$ ความสูง $= 80$ เมตร หาระยะราบ $d$ จาก $\\tan 30^\\circ = \\frac{80}{d} \\implies \\frac{1}{\\sqrt{3}} = \\frac{80}{d} \\implies d = 80\\sqrt{3}$ เมตร"
      },
      {
        id: 26,
        topicId: 11,
        topicName: "หัวข้อที่ 11: การหาระยะทางและความสูง",
        difficulty: 2, // ปานกลาง
        question: "โคมไฟบอลลูนลอยนิ่งอยู่เหนือแนวถนน ชายคนหนึ่งวัดมุมเงยมองยอดบอลลูนได้ $45^\\circ$ เมื่อเดินถอยหลังหนีห่างออกไปตามแนวถนนอีก $50$ เมตรเขาวัดมุมเงยมองขึ้นไปใหม่ได้มุมกว้างเหลือ $30^\\circ$ จงหาความสูงเชิงดิ่งของโคมไฟบอลลูนนี้?",
        options: [
          "ก. $25(\\sqrt{3} + 1)$ เมตร",
          "ข. $25(\\sqrt{3} - 1)$ เมตร",
          "ค. $50(\\sqrt{3} - 1)$ เมตร",
          "ง. $50\\sqrt{3}$ เมตร"
        ],
        answer: 0,
        solution: "ให้บอลลูนสูง $h$ เมตร 1) จากสามเหลี่ยมรูปแรกมุม $45^\\circ$: ระยะห่างฐานคือ $x \\implies \\tan 45^\\circ = h/x \\implies x = h$ 2) จากสามเหลี่ยมใหญ่มุม $30^\\circ$: ระยะห่างฐานเพิ่มเป็น $x + 50 = h + 50 \\implies \\tan 30^\\circ = \\frac{h}{h+50} \\implies \\frac{1}{\\sqrt{3}} = \\frac{h}{h+50} \\implies h + 50 = h\\sqrt{3} \\implies h(\\sqrt{3} - 1) = 50 \\implies h = \\frac{50}{\\sqrt{3}-1}$ ปรับเศษส่วนคอนจูเกต: $h = \\frac{50(\\sqrt{3}+1)}{3-1} = 25(\\sqrt{3}+1)$ เมตร"
      },
      {
        id: 27,
        topicId: 11,
        topicName: "หัวข้อที่ 11: การหาระยะทางและความสูง",
        difficulty: 3, // ยาก
        question: "จากจุด $A$ บนพื้นดิน ชายคนหนึ่งมองขึ้นไปที่ยอดตึกด้วยมุมเงย $30^\\circ$ เมื่อเขาเดินเข้าหาตึกตามแนวราบเป็นระยะทาง $40$ เมตร ถึงจุด $B$ เขามองเห็นยอดตึกขยับมุมเงยขึ้นเป็น $60^\\circ$ ความสูงของตึกมีค่ากี่เมตร?",
        options: ["ก. $20\\sqrt{3}$ เมตร", "ข. $40\\sqrt{3}$ เมตร", "ค. $20$ เมตร", "ง. $40$ เมตร"],
        answer: 0,
        solution: "ให้ตึกสูง $h$ เมตร และจุด $B$ อยู่ห่างตึกเป็นระยะ $x$ เมตร 1) ในสามเหลี่ยมมุมเงย $60^\\circ$: $\\tan 60^\\circ = h/x \\implies x = h/\\sqrt{3}$ 2) ในสามเหลี่ยมมุมเงย $30^\\circ$ (ห่างตึก $= x+40$): $\\tan 30^\\circ = \\frac{h}{x+40} \\implies \\frac{1}{\\sqrt{3}} = \\frac{h}{h/\\sqrt{3}+40} \\implies \\frac{h}{3} + \\frac{40}{\\sqrt{3}} = h \\implies \\frac{2h}{3} = \\frac{40}{\\sqrt{3}} \\implies h = 20\\sqrt{3}$ เมตร"
      },

      // บูรณาการ (Integrated): 3 ข้อ
      {
        id: 28,
        topicId: 0,
        topicName: "หัวข้อบูรณาการแนวคิด",
        difficulty: 2, // ปานกลาง
        question: "จงหาค่าของ $\\sin\\left(\\arccos\\left(\\frac{4}{5}\\right) + \\arcsin\\left(\\frac{12}{13}\\right)\\right)$?",
        options: ["ก. $\\frac{63}{65}$", "ข. $\\frac{56}{65}$", "ค. $\\frac{16}{65}$", "ง. $\\frac{33}{65}$"],
        answer: 0,
        solution: "ให้ $A = \\arccos(4/5) \\implies \\cos A = 4/5, \\sin A = 3/5$ และ $B = \\arcsin(12/13) \\implies \\sin B = 12/13, \\cos B = 5/13$ โจทย์ต้องการหา $\\sin(A+B)$ จากสูตรผลรวมไซน์: $\\sin(A+B) = \\sin A \\cos B + \\cos A \\sin B = \\left(\\frac{3}{5}\\right)\\left(\\frac{5}{13}\\right) + \\left(\\frac{4}{5}\\right)\\left(\\frac{12}{13}\\right) = \\frac{15}{65} + \\frac{48}{65} = \\frac{63}{65}$"
      },
      {
        id: 29,
        topicId: 0,
        topicName: "หัวข้อบูรณาการแนวคิด",
        difficulty: 3, // ยาก
        question: "กำหนดให้ $\\sin \\theta + \\cos \\theta = \\frac{1}{3}$ จงหาค่าของ $\\sin^3 \\theta + \\cos^3 \\theta$?",
        options: ["ก. $\\frac{13}{27}$", "ข. $\\frac{23}{27}$", "ค. $\\frac{11}{27}$", "ง. $\\frac{19}{27}$"],
        answer: 0,
        solution: "1) ยกกำลังสองสมการตั้งต้น: $(\\sin \\theta + \\cos \\theta)^2 = 1/9 \\implies 1 + 2\\sin \\theta \\cos \\theta = 1/9 \\implies \\sin \\theta \\cos \\theta = -4/9$ 2) ใช้สูตรแยกผลบวกกำลังสาม: $x^3 + y^3 = (x+y)(x^2 - xy + y^2)$ จะได้: $\\sin^3 \\theta + \\cos^3 \\theta = (\\sin \\theta + \\cos \\theta)(\\sin^2 \\theta - \\sin \\theta \\cos \\theta + \\cos^2 \\theta) = (\\sin \\theta + \\cos \\theta)(1 - \\sin \\theta \\cos \\theta)$ แทนค่าลงไป: $(1/3)(1 - (-4/9)) = (1/3)(13/9) = 13/27$"
      },
      {
        id: 30,
        topicId: 0,
        topicName: "หัวข้อบูรณาการแนวคิด",
        difficulty: 3, // ยาก
        question: "เซตคำตอบทั่วไปของสมการ $\\sin 3x + \\sin x = 0$ ตรงกับเซตข้อใด (กำหนดให้ $n \\in \\mathbb{Z}$)?",
        options: [
          "ก. $\\left\\{\\frac{n\\pi}{2}\\right\\}$",
          "ข. $\\{n\\pi\\}$",
          "ค. $\\left\\{\\frac{n\\pi}{4}\\right\\}$",
          "ง. $\\{2n\\pi\\}$"
        ],
        answer: 0,
        solution: "ใช้สูตรแปลงผลบวกเป็นผลคูณ: $\\sin A + \\sin B = 2\\sin\\left(\\frac{A+B}{2}\\right)\\cos\\left(\\frac{A-B}{2}\\right)$ จะได้: $\\sin 3x + \\sin x = 2\\sin 2x \\cos x = 0$ ดังนั้น: 1) $\\sin 2x = 0 \\implies 2x = n\\pi \\implies x = \\frac{n\\pi}{2}$ 2) $\\cos x = 0 \\implies x = k\\pi + \\frac{\\pi}{2}$ ซึ่งสังเกตได้ว่ากลุ่มคำตอบที่สองนี้ถูกบรรจุคลุมอยู่ภายในกลุ่มคำตอบแรกเรียบร้อยแล้ว (เมื่อ $n$ เป็นเลขคี่) ดังนั้น คำตอบทั่วไปสุทธิคือ $x = \\frac{n\\pi}{2}$"
      }
    ];
  }

  // ตัวแผงหลักควบคุมการเรนเดอร์หน้าจอตามแต่ละ State
  render() {
    this.container.innerHTML = "";
    
    // 1. หน้าจอลงทะเบียนชื่อก่อนทำข้อสอบ
    if (this.quizState === 'register') {
      this.renderRegisterScreen();
    }
    // 2. หน้าจอขณะกำลังสอบ
    else if (this.quizState === 'testing') {
      this.renderTestingScreen();
    }
    // 3. หน้าจอกล่องประเมินความพึงพอใจหลังกดส่งคำตอบ
    else if (this.quizState === 'survey') {
      this.renderSurveyScreen();
    }
    // 4. หน้าจอแสดงผลวิเคราะห์คะแนนสอบเฉลย และปุ่มทบทวน
    else if (this.quizState === 'result') {
      this.renderResultScreen();
    }
  }

  // วาดหน้าลงทะเบียนเข้าสอบ
  renderRegisterScreen() {
    this.container.innerHTML = `
      <div class="register-container glass-panel animate-fade-in">
        <h2 class="section-title text-center"><i class="fas fa-file-signature text-yellow"></i> แบบทดสอบวัดความรู้หลังเรียน (Post-test)</h2>
        <p class="text-center subtitle-text">แบบทดสอบปรนัยจำนวน 30 ข้อ เพื่อประเมินผลความเข้าใจเรื่องฟังก์ชันตรีโกณมิติ ม.5</p>
        
        <div class="register-info-box">
          <p>📝 <strong>กติกาและหลักเกณฑ์การทำข้อสอบ:</strong></p>
          <ul>
            <li>เวลาในการทำข้อสอบจำกัดที่ <strong>60 นาที</strong></li>
            <li>คะแนนเต็ม 30 คะแนน เกณฑ์การผ่านคือ <strong>70% (ทำถูก 21 ข้อขึ้นไป)</strong></li>
            <li>ระบบจะบันทึกชื่อ ชั้นเรียน และผลสอบของคุณขึ้นสู่ระบบฐานข้อมูลคลาวด์ของคุณครูโดยอัตโนมัติ</li>
          </ul>
        </div>

        <form id="quiz-register-form" class="register-form">
          <div class="input-group-field">
            <label for="student-name-input">ชื่อ-นามสกุล นักเรียน:</label>
            <input type="text" id="student-name-input" placeholder="ตัวอย่าง: นายสมชาย รักคณิต" required />
          </div>
          <div class="input-group-field">
            <label for="student-class-input">ชั้นเรียน / เลขที่:</label>
            <input type="text" id="student-class-input" placeholder="ตัวอย่าง: ม.5/1 เลขที่ 7" required />
          </div>
          <button type="submit" class="btn-primary btn-block"><i class="fas fa-play"></i> เริ่มต้นทำแบบทดสอบ</button>
        </form>
      </div>
    `;

    document.getElementById('quiz-register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.studentName = document.getElementById('student-name-input').value.trim();
      this.studentClass = document.getElementById('student-class-input').value.trim();
      
      this.quizState = 'testing';
      this.startTimer();
      this.render();
    });
  }

  // วาดหน้าหลักการทำข้อสอบ
  renderTestingScreen() {
    // กรองลิสต์คำถามที่จะแสดง (กรณีสอบปกติ = 30 ข้อ, กรณีรีไทรทำเฉพาะข้อผิด = ลิสต์ข้อผิด)
    const questionsList = this.isRetryingIncorrect 
      ? this.incorrectIndexesToRetry.map(idx => this.questions[idx]) 
      : this.questions;

    const totalQ = questionsList.length;
    const currentQ = questionsList[this.currentQuestionIndex];
    
    // ดัชนีข้อจริงในคลังข้อสอบ 30 ข้อหลัก
    const actualGlobalIndex = this.isRetryingIncorrect 
      ? this.incorrectIndexesToRetry[this.currentQuestionIndex] 
      : this.currentQuestionIndex;

    const selectedAns = this.isRetryingIncorrect 
      ? this.retrySelectedAnswers[this.currentQuestionIndex] 
      : this.selectedAnswers[actualGlobalIndex];

    const isFlagged = this.flaggedQuestions[actualGlobalIndex];

    // สร้างตารางเลขข้อด่วน (Grid Navigation)
    let gridHTML = "";
    for (let i = 0; i < totalQ; i++) {
      const idx = this.isRetryingIncorrect ? this.incorrectIndexesToRetry[i] : i;
      const ans = this.isRetryingIncorrect ? this.retrySelectedAnswers[i] : this.selectedAnswers[idx];
      const flg = this.flaggedQuestions[idx];
      
      let btnClass = "grid-btn-unanswered";
      if (i === this.currentQuestionIndex) btnClass = "grid-btn-active";
      else if (flg) btnClass = "grid-btn-flagged";
      else if (ans !== null && ans !== undefined) btnClass = "grid-btn-answered";

      gridHTML += `<button class="grid-nav-btn ${btnClass}" data-index="${i}">${i + 1}</button>`;
    }

    // โครงสร้างหน้าทำข้อสอบ
    this.container.innerHTML = `
      <div class="testing-layout animate-fade-in">
        <div class="test-content-area glass-panel">
          <!-- ส่วนหัวของบททดสอบ -->
          <div class="test-header">
            <div class="test-identity-badge">
              <span class="badge-tag"><i class="fas fa-user-graduate"></i> ${this.studentName} (${this.studentClass})</span>
              ${this.isRetryingIncorrect ? '<span class="badge-tag retry-badge"><i class="fas fa-undo"></i> โหมดฝึกซ้ำข้อผิดพลาด</span>' : ''}
            </div>
            <div class="test-timer" id="test-timer-display">
              <i class="far fa-clock text-yellow"></i> เวลาคงเหลือ: ${this.getFormattedTime()}
            </div>
          </div>

          <!-- กล่องคำถาม -->
          <div class="test-question-box">
            <div class="question-header">
              <span class="question-number">คำถามข้อที่ ${this.currentQuestionIndex + 1} จาก ${totalQ}</span>
              <span class="question-difficulty-badge difficulty-${currentQ.difficulty}">
                ${currentQ.difficulty === 1 ? 'ง่าย' : currentQ.difficulty === 2 ? 'ปานกลาง' : 'ยาก'}
              </span>
            </div>
            <p class="question-text text-katex" id="katex-quiz-question">${currentQ.question}</p>
          </div>

          <!-- ตัวเลือกคำตอบ -->
          <div class="test-options-list">
            ${currentQ.options.map((opt, oIdx) => {
              const isChecked = selectedAns === oIdx;
              return `
                <label class="option-card ${isChecked ? 'option-checked' : ''}">
                  <input type="radio" name="quiz-option" value="${oIdx}" ${isChecked ? 'checked' : ''} />
                  <span class="option-text text-katex">${opt}</span>
                </label>
              `;
            }).join('')}
          </div>

          <!-- แผงปุ่มนำทางล่าง -->
          <div class="test-control-panel">
            <button class="btn-secondary" id="btn-quiz-prev" ${this.currentQuestionIndex === 0 ? 'disabled' : ''}>
              <i class="fas fa-chevron-left"></i> ข้อก่อนหน้า
            </button>
            <button class="btn-flag ${isFlagged ? 'flagged' : ''}" id="btn-quiz-flag">
              <i class="fas fa-bookmark"></i> ${isFlagged ? 'ยกเลิกการทำเครื่องหมาย' : 'ทำเครื่องหมายทบทวน'}
            </button>
            ${this.currentQuestionIndex === totalQ - 1 ? 
              `<button class="btn-success" id="btn-quiz-submit"><i class="fas fa-paper-plane"></i> ส่งข้อสอบ</button>` : 
              `<button class="btn-primary" id="btn-quiz-next">ข้อถัดไป <i class="fas fa-chevron-right"></i></button>`
            }
          </div>
        </div>

        <!-- แผงแสดงสถิติเลขข้อด้านขวา -->
        <div class="test-sidebar-area glass-panel">
          <h4 class="sidebar-title text-center"><i class="fas fa-th"></i> แผงควบคุมกระดาษคำตอบ</h4>
          <div class="grid-nav-container">
            ${gridHTML}
          </div>
          <div class="grid-status-legend">
            <span class="legend-item"><span class="legend-dot unanswered"></span> ยังไม่ตอบ</span>
            <span class="legend-item"><span class="legend-dot answered"></span> ตอบแล้ว</span>
            <span class="legend-item"><span class="legend-dot flagged"></span> ปักธงทบทวน</span>
          </div>
        </div>
      </div>
    `;

    // เรนเดอร์ข้อความคำถามและตัวเลือกด้วย KaTeX ออโต้
    try {
      if (typeof renderMathInElement !== 'undefined') {
        renderMathInElement(document.getElementById('quiz-engine-mount'), {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false}
          ],
          throwOnError: false
        });
      }
    } catch (e) {
      console.warn("เกิดข้อผิดพลาดในการโหลด KaTeX ในหน้าสอบ:", e);
    }

    this.bindTestingEvents();
  }

  // ผูกตัวดักจับเหตุการณ์ในหน้าจอทำข้อสอบ
  bindTestingEvents() {
    const questionsList = this.isRetryingIncorrect 
      ? this.incorrectIndexesToRetry.map(idx => this.questions[idx]) 
      : this.questions;
    
    const actualGlobalIndex = this.isRetryingIncorrect 
      ? this.incorrectIndexesToRetry[this.currentQuestionIndex] 
      : this.currentQuestionIndex;

    // การตอบข้อสอบ (Radio click)
    const options = document.querySelectorAll('input[name="quiz-option"]');
    options.forEach(radio => {
      radio.addEventListener('change', (e) => {
        const val = parseInt(e.target.value);
        if (this.isRetryingIncorrect) {
          this.retrySelectedAnswers[this.currentQuestionIndex] = val;
        } else {
          this.selectedAnswers[actualGlobalIndex] = val;
        }
        
        // ขยับเพิ่ม Class ตกแต่งการเลือก
        const cards = document.querySelectorAll('.option-card');
        cards.forEach((c, idx) => {
          if (idx === val) c.classList.add('option-checked');
          else c.classList.remove('option-checked');
        });
      });
    });

    // ปุ่มข้อถัดไป
    const btnNext = document.getElementById('btn-quiz-next');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        if (this.currentQuestionIndex < questionsList.length - 1) {
          this.currentQuestionIndex++;
          this.render();
        }
      });
    }

    // ปุ่มข้อก่อนหน้า
    const btnPrev = document.getElementById('btn-quiz-prev');
    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        if (this.currentQuestionIndex > 0) {
          this.currentQuestionIndex--;
          this.render();
        }
      });
    }

    // ปุ่มปักธงทบทวน
    document.getElementById('btn-quiz-flag').addEventListener('click', () => {
      this.flaggedQuestions[actualGlobalIndex] = !this.flaggedQuestions[actualGlobalIndex];
      this.render();
    });

    // คลิกปุ่มจากตาราง Grid ย้ายข้อทันที
    const gridBtns = document.querySelectorAll('.grid-nav-btn');
    gridBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetIdx = parseInt(e.target.getAttribute('data-index'));
        this.currentQuestionIndex = targetIdx;
        this.render();
      });
    });

    // ปุ่มกดส่งข้อสอบ
    const btnSubmit = document.getElementById('btn-quiz-submit');
    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => {
        this.confirmSubmitQuiz();
      });
    }
  }

  // เริ่มตัวนับเวลา 60 นาทีถอยหลัง
  startTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      
      const timerDisplay = document.getElementById('test-timer-display');
      if (timerDisplay) {
        timerDisplay.innerHTML = `<i class="far fa-clock text-yellow"></i> เวลาคงเหลือ: ${this.getFormattedTime()}`;
      }
      
      if (this.timerSeconds <= 0) {
        clearInterval(this.timerInterval);
        alert("หมดเวลาทำข้อสอบแล้ว! ระบบจะทำการส่งข้อสอบของคุณโดยอัตโนมัติ");
        this.submitQuiz();
      }
    }, 1000);
  }

  // แปลงวินาทีเป็นชั่วโมง:นาที:วินาที
  getFormattedTime() {
    const hours = Math.floor(this.timerSeconds / 3600);
    const minutes = Math.floor((this.timerSeconds % 3600) / 60);
    const secs = this.timerSeconds % 60;
    
    const hText = hours > 0 ? `${hours}:` : '';
    const mText = minutes < 10 ? `0${minutes}` : minutes;
    const sText = secs < 10 ? `0${secs}` : secs;
    
    return `${hText}${mText}:${sText} นาที`;
  }

  // ตรวจสอบความถูกต้องและแจ้งเตือนนักเรียนหากยังมีข้อที่ทำไม่ครบก่อนส่งข้อสอบ
  confirmSubmitQuiz() {
    const questionsList = this.isRetryingIncorrect 
      ? this.incorrectIndexesToRetry.map(idx => this.questions[idx]) 
      : this.questions;
      
    let unansweredCount = 0;
    
    for (let i = 0; i < questionsList.length; i++) {
      const idx = this.isRetryingIncorrect ? this.incorrectIndexesToRetry[i] : i;
      const ans = this.isRetryingIncorrect ? this.retrySelectedAnswers[i] : this.selectedAnswers[idx];
      if (ans === null || ans === undefined) {
        unansweredCount++;
      }
    }

    let confirmMsg = "คุณต้องการส่งกระดาษคำตอบใช่หรือไม่?";
    if (unansweredCount > 0) {
      confirmMsg = `⚠️ คุณยังไม่ได้ทำข้อสอบอีก ${unansweredCount} ข้อ! ยืนยันที่จะส่งข้อสอบหรือไม่?`;
    }

    if (confirm(confirmMsg)) {
      this.submitQuiz();
    }
  }

  // ยกเลิกนาฬิกาและนำทางไปสู่หน้าทำแบบประเมินความพึงพอใจ
  submitQuiz() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    
    this.quizState = 'survey';
    this.render();
  }

  // เรนเดอร์กล่องแบบประเมินความพึงพอใจการใช้งานหลังสอบเสร็จ (Satisfaction Survey)
  renderSurveyScreen() {
    this.container.innerHTML = `
      <div class="survey-container glass-panel animate-fade-in text-center">
        <h2 class="section-title"><i class="fas fa-star-half-alt text-yellow"></i> การประเมินความพึงพอใจในการเรียนรู้</h2>
        <p class="subtitle-text">ขอความกรุณาประเมินความพึงพอใจ เพื่อนำข้อมูลไปปรับปรุงระบบ AI ตรีโกณมิติให้ดียิ่งขึ้นครับ</p>
        
        <div class="survey-box">
          <p class="font-bold">1. ระดับความพึงพอใจต่อระบบแอปพลิเคชันโดยภาพรวม:</p>
          <div class="star-rating-widget" id="survey-stars">
            <span class="star-node" data-value="1"><i class="far fa-star"></i></span>
            <span class="star-node" data-value="2"><i class="far fa-star"></i></span>
            <span class="star-node" data-value="3"><i class="far fa-star"></i></span>
            <span class="star-node" data-value="4"><i class="far fa-star"></i></span>
            <span class="star-node" data-value="5"><i class="far fa-star"></i></span>
          </div>
          <p class="rating-text-feedback" id="star-desc">- กรุณาให้ระดับคะแนน -</p>
          
          <div class="input-group-field text-left" style="margin-top: 25px;">
            <label for="survey-feedback-text">2. ข้อเสนอแนะหรือความคิดเห็นเพิ่มเติมในการพัฒนาระบบ:</label>
            <textarea id="survey-feedback-text" rows="4" placeholder="ตัวอย่าง: เนื้อหาอธิบายที่มาสูตรได้เข้าใจง่ายมากครับ ตัวปรับแต่งกราฟช่วยเพิ่มมุมมองได้ชัดเจนดีมากเลยครับ..."></textarea>
          </div>
          
          <button class="btn-success btn-block" id="btn-submit-survey-data" style="margin-top: 20px;">
            <i class="fas fa-check-circle"></i> ส่งความคิดเห็นและบันทึกคะแนนสอบ
          </button>
        </div>
      </div>
    `;

    this.bindSurveyEvents();
  }

  // ผูกตัวคุมการให้ดาวประเมินผลความพึงพอใจ
  bindSurveyEvents() {
    let selectedRating = 0;
    const starNodes = document.querySelectorAll('.star-node');
    const starDesc = document.getElementById('star-desc');
    
    const descriptions = {
      1: "ต้องปรับปรุงอย่างยิ่ง (Very Dissatisfied)",
      2: "ควรปรับปรุง (Dissatisfied)",
      3: "พึงพอใจปานกลาง (Neutral)",
      4: "พึงพอใจมาก (Satisfied)",
      5: "พึงพอใจอย่างที่สุดพรีเมียม (Highly Satisfied)"
    };

    starNodes.forEach(star => {
      // เอาเมาส์มาวางทับแสดงแสงดาว
      star.addEventListener('mouseover', (e) => {
        const val = parseInt(e.currentTarget.getAttribute('data-value'));
        this.highlightStars(val);
        starDesc.innerText = descriptions[val];
      });

      // เอาเมาส์ออกคืนสู่ระดับดาวที่เลือก
      star.addEventListener('mouseout', () => {
        this.highlightStars(selectedRating);
        starDesc.innerText = selectedRating > 0 ? descriptions[selectedRating] : '- กรุณาให้ระดับคะแนน -';
      });

      // กดคลิกเลือกคะแนนดาว
      star.addEventListener('click', (e) => {
        selectedRating = parseInt(e.currentTarget.getAttribute('data-value'));
        this.highlightStars(selectedRating);
        starDesc.innerText = descriptions[selectedRating];
        // เปลี่ยน Class ให้ดาวคงที่
        starNodes.forEach((s, idx) => {
          if (idx < selectedRating) s.classList.add('selected');
          else s.classList.remove('selected');
        });
      });
    });

    // คลิกปุ่มเซฟประวัติและแบบสอบถาม
    document.getElementById('btn-submit-survey-data').addEventListener('click', async () => {
      if (selectedRating === 0) {
        alert("กรุณาเลือกระดับความพึงพอใจเป็นดวงดาวก่อนส่งนะครับ ขอบคุณครับ");
        return;
      }
      
      const feedback = document.getElementById('survey-feedback-text').value.trim();
      
      // บันทึกคะแนนและประเมินผล
      const btn = document.getElementById('btn-submit-survey-data');
      btn.disabled = true;
      btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> กำลังอัปโหลดข้อมูลเข้าสู่ระบบ...`;

      await this.saveResultsAndSurvey(selectedRating, feedback);
      
      this.quizState = 'result';
      this.render();
    });
  }

  // ไฮไลท์ไอคอนดาวคณิตศาสตร์
  highlightStars(count) {
    const starNodes = document.querySelectorAll('.star-node');
    starNodes.forEach((star, idx) => {
      const icon = star.querySelector('i');
      if (idx < count) {
        icon.className = "fas fa-star text-yellow"; // ดาวสีเหลืองทึบ
      } else {
        icon.className = "far fa-star"; // ดาวขอบจาง
      }
    });
  }

  // คำนวณวิเคราะห์คะแนนสอบและอัปโหลดเข้า Firebase หรือ Local Fallback
  async saveResultsAndSurvey(rating, feedback) {
    let correctCount = 0;
    const weakPointsByTopic = {}; // ตัวสะสมการทำผิดแยกตามบทเรียน
    
    // เริ่มวิเคราะห์คำถาม 30 ข้อ
    this.questions.forEach((q, idx) => {
      const selected = this.selectedAnswers[idx];
      const isCorrect = selected === q.answer;
      
      if (isCorrect) {
        correctCount++;
      } else {
        // เพิ่มบทเรียนที่ทำผิดสะสม
        if (q.topicId > 0) {
          const tName = q.topicName;
          weakPointsByTopic[tName] = (weakPointsByTopic[tName] || 0) + 1;
        }
      }
    });

    const totalQuestions = this.questions.length;
    const percentage = parseFloat(((correctCount / totalQuestions) * 100).toFixed(1));
    const passedStatus = correctCount >= 21; // เกณฑ์ผ่านคือ 21 ข้อ (70%)

    // คำนวณหารายชื่อจุดอ่อนที่ได้คะแนนต่ำกว่า 50% ของแต่ละบท
    const weakTopicsList = [];
    Object.keys(weakPointsByTopic).forEach(topic => {
      // หาจำนวนคำถามในหัวข้อนี้
      const totalQInTopic = this.questions.filter(q => q.topicName === topic).length;
      const incorrectQInTopic = weakPointsByTopic[topic];
      const scoreInTopic = totalQInTopic - incorrectQInTopic;
      
      // ถ้าคะแนนในหัวข้อนั้นต่ำกว่าครึ่งหนึ่งของหัวข้อ ให้จัดเป็นจุดอ่อนที่ควรทบทวนด่วน
      if (scoreInTopic / totalQInTopic < 0.5) {
        weakTopicsList.push(topic);
      }
    });

    const timeSpent = 60 * 60 - this.timerSeconds; // หาเวลาที่ใช้จริงเป็นวินาที

    const docData = {
      studentName: this.studentName,
      studentClass: this.studentClass,
      score: correctCount,
      totalQuestions: totalQuestions,
      percentage: percentage,
      passed: passedStatus,
      timeSpentSeconds: timeSpent,
      weakTopics: weakTopicsList,
      satisfactionRating: rating,
      satisfactionFeedback: feedback
    };

    // ส่งเข้าฐานข้อมูล Firebase (หรือ Local Storage ถ้าล้มเหลว)
    const resultInfo = await window.firebaseHandler.saveStudentResult(docData);
    
    // เซฟความคืบหน้าของบทเรียน หัวข้อที่ 12 ลงระบบส่วนกลางเพื่อโชว์ใน Sidebar
    if (window.trigonometryTutorApp) {
      window.trigonometryTutorApp.saveTopicProgress(12, true, correctCount, totalQuestions);
    }

    console.log("บันทึกข้อมูลคะแนนสำเร็จเรียบร้อย:", resultInfo);
  }

  // วาดหน้าผลสรุปการสอบและเฉลยละเอียด
  renderResultScreen() {
    let correctCount = 0;
    const weakPointsByTopic = {};
    const incorrectIndexes = [];

    this.questions.forEach((q, idx) => {
      const selected = this.selectedAnswers[idx];
      const isCorrect = selected === q.answer;
      if (isCorrect) {
        correctCount++;
      } else {
        incorrectIndexes.push(idx);
        if (q.topicId > 0) {
          const tName = q.topicName;
          weakPointsByTopic[tName] = (weakPointsByTopic[tName] || 0) + 1;
        }
      }
    });

    const totalQuestions = this.questions.length;
    const scorePct = (correctCount / totalQuestions) * 100;
    const isPassed = correctCount >= 21;

    // คำนวณเกรด
    let grade = "F";
    if (scorePct >= 80) grade = "A";
    else if (scorePct >= 70) grade = "B";
    else if (scorePct >= 60) grade = "C";
    else if (scorePct >= 50) grade = "D";

    // สรุปรายชื่อจุดอ่อน
    const weakTopicsList = [];
    Object.keys(weakPointsByTopic).forEach(topic => {
      const totalQInTopic = this.questions.filter(q => q.topicName === topic).length;
      const incorrectQInTopic = weakPointsByTopic[topic];
      const scoreInTopic = totalQInTopic - incorrectQInTopic;
      if (scoreInTopic / totalQInTopic < 0.5) {
        weakTopicsList.push(topic);
      }
    });

    // วาดเนื้อหาหน้าวิเคราะห์ผลสอบ
    this.container.innerHTML = `
      <div class="result-layout animate-fade-in">
        <!-- 1. บล็อกคะแนนหลัก -->
        <div class="result-summary-card glass-panel text-center">
          <h2 class="section-title"><i class="fas fa-poll-h"></i> สรุปผลคะแนนการสอบ</h2>
          
          <div class="result-score-circle ${isPassed ? 'passed' : 'failed'}">
            <span class="score-num">${correctCount}</span>
            <span class="score-total">/ ${totalQuestions} คะแนน</span>
          </div>

          <div class="result-grade-badge grade-${grade}">
            เกรด ${grade}
          </div>

          <p class="status-msg-block">
            สถานะสอบ: ${isPassed ? 
              '<span class="passed-text font-bold"><i class="fas fa-check-circle"></i> ผ่านการทดสอบ (ผ่านเกณฑ์ขั้นต่ำ 70%)</span>' : 
              '<span class="failed-text font-bold"><i class="fas fa-times-circle"></i> ไม่ผ่านการทดสอบ (เกณฑ์ขั้นต่ำคือ 21 ข้อ)</span>'
            }
          </p>

          <p class="subtitle-text" style="margin-top: 10px;">
            ความสำเร็จเชิงทฤษฎีคิดเป็น: <strong>${scorePct.toFixed(1)}%</strong> | เวลาที่ใช้: <strong>${this.getFormattedTimeSpent(totalQuestions)}</strong>
          </p>

          <!-- ปุ่มกระตุ้นทำซ้ำข้อผิดพลาด -->
          ${incorrectIndexes.length > 0 ? `
            <div class="retry-action-box" style="margin-top: 25px;">
              <p class="subtitle-text text-yellow"><i class="fas fa-lightbulb"></i> แนะนำ: คุณทำข้อสอบผิดไปทั้งหมด ${incorrectIndexes.length} ข้อ ลองเข้าโหมดฝึกฝนแก้โจทย์เฉพาะข้อที่คุณทำผิดเพื่อท้าทายตนเองสิครับ!</p>
              <button class="btn-primary" id="btn-quiz-retry-errors" style="margin-top: 10px;">
                <i class="fas fa-undo"></i> ฝึกซ้ำเฉพาะข้อที่ทำผิด (${incorrectIndexes.length} ข้อ)
              </button>
            </div>
          ` : ''}
        </div>

        <!-- 2. บล็อกวิเคราะห์จุดอ่อน (Weak Point Analysis) -->
        <div class="result-weakness-card glass-panel" style="margin-top: 25px;">
          <h3 class="section-title"><i class="fas fa-chart-pie text-red"></i> บทวิเคราะห์จุดอ่อนและข้อเสนอแนะในการเรียนรู้</h3>
          ${weakTopicsList.length > 0 ? `
            <p class="failed-text font-bold">จากการวิเคราะห์พบหัวข้อที่คุณทำคะแนนต่ำกว่า 50% และควรทบทวนด่วน ดังนี้:</p>
            <ul class="weak-topics-list">
              ${weakTopicsList.map(topic => `
                <li class="weak-topic-item">
                  <i class="fas fa-exclamation-triangle text-yellow"></i> <strong>${topic}</strong>
                  <br><span class="desc-text-soft">คำแนะนำ: แนะนำให้กลับไปทบทวนสูตร ที่มา และลองทำแบบฝึกหัดในหัวข้อนี้อีกครั้งเพื่อสร้างโครงสร้างความเข้าใจใหม่</span>
                </li>
              `).join('')}
            </ul>
          ` : `
            <p class="passed-text font-bold"><i class="fas fa-medal text-yellow"></i> ยอดเยี่ยมมากครับ! ระบบวิเคราะห์ไม่พบหัวข้อจุดอ่อนเฉพาะตัวใดๆ คุณมีความเข้าใจคณิตศาสตร์ตรีโกณมิติครอบคลุมดีมากครับ!</p>
          `}
        </div>

        <!-- 3. ส่วนเฉลยละเอียดรายข้อ (Step-by-Step Solutions) -->
        <div class="result-solutions-container glass-panel" style="margin-top: 25px;">
          <h3 class="section-title text-center"><i class="fas fa-book-open text-cyan"></i> เฉลยคำตอบและวิธีทำโดยละเอียด</h3>
          <p class="text-center subtitle-text" style="margin-bottom: 20px;">สัญลักษณ์และเฉลยสูตรตรีโกณมิติทั้งหมดสามารถเปิดทบทวนทฤษฎีได้เรียงทีละข้อครับ</p>
          
          <div class="solutions-accordion-list">
            ${this.questions.map((q, idx) => {
              const userAns = this.selectedAnswers[idx];
              const isCorrect = userAns === q.answer;
              
              const userAnsText = userAns !== null && userAns !== undefined ? q.options[userAns] : "ไม่ได้ทำข้อนี้";
              const correctAnsText = q.options[q.answer];

              return `
                <div class="solution-item-card ${isCorrect ? 'sol-correct' : 'sol-incorrect'}">
                  <button class="sol-accordion-header" id="sol-btn-${idx}">
                    <span class="sol-title">
                      ${isCorrect ? 
                        '<i class="fas fa-check-circle text-green"></i>' : 
                        '<i class="fas fa-times-circle text-red"></i>'
                      }
                      <strong>ข้อที่ ${idx + 1}:</strong> ${q.topicName}
                    </span>
                    <i class="fas fa-chevron-down caret-icon"></i>
                  </button>
                  <div class="sol-accordion-content hidden" id="sol-content-${idx}">
                    <div class="sol-inner-box">
                      <p class="font-bold">โจทย์คำถาม:</p>
                      <div class="sol-question-render text-katex" id="katex-sol-q-${idx}">${q.question}</div>
                      
                      <div class="sol-answer-comparison">
                        <p>🔴 คำตอบของคุณ: <span class="text-katex font-bold" id="katex-sol-user-${idx}">${userAnsText}</span></p>
                        <p>🟢 คำตอบที่ถูกต้อง: <span class="text-katex font-bold" id="katex-sol-correct-${idx}">${correctAnsText}</span></p>
                      </div>

                      <p class="font-bold text-yellow" style="margin-top: 15px;"><i class="fas fa-lightbulb"></i> วิธีคิดแบบลำดับขั้น (Step-by-Step Explanation):</p>
                      <div class="sol-explanation-text text-katex" id="katex-sol-exp-${idx}">${q.solution}</div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    this.bindResultEvents();
    this.renderResultKaTeX();
  }

  // ผูกตัวคุมทรานซิชันในหน้าสรุปคะแนน
  bindResultEvents() {
    // 1. ตัวควบคุม Accordion เปิด-ปิดเฉลยละเอียด
    const headers = document.querySelectorAll('.sol-accordion-header');
    headers.forEach(header => {
      header.addEventListener('click', (e) => {
        const id = e.currentTarget.id.replace('sol-btn-', '');
        const content = document.getElementById(`sol-content-${id}`);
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

    // 2. ปลุกระบบทำซ้ำข้อสอบเฉพาะข้อผิดพลาด
    const btnRetryErrors = document.getElementById('btn-quiz-retry-errors');
    if (btnRetryErrors) {
      btnRetryErrors.addEventListener('click', () => {
        this.startRetryIncorrectMode();
      });
    }
  }

  // เรนเดอร์เฉลยสูตรคณิตด้วย KaTeX ทั้งหมด 30 ข้อหลัก
  renderResultKaTeX() {
    try {
      if (typeof renderMathInElement !== 'undefined') {
        renderMathInElement(document.getElementById('quiz-engine-mount'), {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false}
          ],
          throwOnError: false
        });
      }
    } catch (e) {
      console.warn("ไม่สามารถเรนเดอร์สูตร KaTeX ในหน้ารายละเอียดเฉลยได้:", e);
    }
  }

  // คำนวณหาความต่างเวลาทำข้อสอบ
  getFormattedTimeSpent(totalQ) {
    const seconds = 60 * 60 - this.timerSeconds;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} นาที ${secs} วินาที`;
  }

  // เริ่มโหมดทำโจทย์ซ้ำเฉพาะข้อที่ผิด
  startRetryIncorrectMode() {
    const incorrectIndexes = [];
    this.questions.forEach((q, idx) => {
      if (this.selectedAnswers[idx] !== q.answer) {
        incorrectIndexes.push(idx);
      }
    });

    if (incorrectIndexes.length === 0) return;

    this.isRetryingIncorrect = true;
    this.incorrectIndexesToRetry = incorrectIndexes;
    
    // ตั้งค่าใหม่
    this.currentQuestionIndex = 0;
    this.retrySelectedAnswers = new Array(incorrectIndexes.length).fill(null);
    this.quizState = 'testing';
    
    // ตั้งเวลารอบใหม่เฉพาะสำหรับแก้ตัว (เวลา 30 นาที)
    this.timerSeconds = 30 * 60;
    this.startTimer();
    
    this.render();
  }
}

// ผูกเข้า Global Scope
window.TrigonometryQuizEngine = TrigonometryQuizEngine;
