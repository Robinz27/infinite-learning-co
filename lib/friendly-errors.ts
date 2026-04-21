/**
 * Map common Supabase / auth errors to user-friendly Thai messages.
 * Falls back to the original message if no pattern matches.
 */
export function friendlyAuthError(err: unknown, fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่"): string {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : ""
  if (!raw) return fallback
  const msg = raw.toLowerCase()

  if (msg.includes("invalid login credentials") || msg.includes("invalid_credentials")) {
    return "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
  }
  if (msg.includes("email not confirmed")) {
    return "กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ"
  }
  if (msg.includes("user already registered") || msg.includes("already registered")) {
    return "อีเมลนี้ถูกใช้งานแล้ว ลองเข้าสู่ระบบแทน"
  }
  if (msg.includes("password should be at least")) {
    return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return "ส่งคำขอบ่อยเกินไป กรุณารออีกสักครู่แล้วลองใหม่"
  }
  if (msg.includes("invalid email")) {
    return "รูปแบบอีเมลไม่ถูกต้อง"
  }
  if (msg.includes("network") || msg.includes("fetch")) {
    return "เชื่อมต่อเครือข่ายไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต"
  }
  if (msg.includes("signup disabled") || msg.includes("signups not allowed")) {
    return "ขณะนี้ปิดรับสมัครสมาชิกชั่วคราว"
  }
  return raw
}

/**
 * Map a generic error (admin CRUD, server actions) to a Thai message.
 */
export function friendlyError(err: unknown, fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่"): string {
  const raw = err instanceof Error ? err.message : typeof err === "string" ? err : ""
  if (!raw) return fallback
  const msg = raw.toLowerCase()

  if (msg.includes("duplicate key") || msg.includes("unique constraint")) {
    return "มีข้อมูลซ้ำในระบบ ลองใช้ค่าที่ไม่ซ้ำ"
  }
  if (msg.includes("foreign key")) {
    return "ไม่สามารถดำเนินการได้ เนื่องจากมีการอ้างอิงอยู่"
  }
  if (msg.includes("permission denied") || msg.includes("not authorized") || msg.includes("row-level security")) {
    return "ไม่มีสิทธิ์ดำเนินการนี้"
  }
  if (msg.includes("network") || msg.includes("fetch")) {
    return "เชื่อมต่อเครือข่ายไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต"
  }
  return raw
}
