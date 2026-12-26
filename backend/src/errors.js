/** ข้อผิดพลาดที่บอกผู้ใช้ได้ ข้อความต้องบอกว่าให้ทำอะไรต่อ */
export class AppError extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
