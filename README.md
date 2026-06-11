# PepsLive Bang Fai Timer Dock

OBS Custom Browser Dock สำหรับจับเวลาบั้งไฟโดยเฉพาะ แสดงเวลาเป็นวินาทีล้วน เช่น `60.000` และไม่แปลงเป็นรูปแบบนาที

## ไฟล์หลัก

```text
PepsLive_BangFai_Timer_Dock.html
timer.html
index.html
```

- `PepsLive_BangFai_Timer_Dock.html` คือ Dock หลัก
- `timer.html` เป็น alias ที่ redirect ไป Dock หลัก
- `index.html` เปิด Dock หลักทันที เพื่อกันสับสนกับ Dock V1 เดิม

## เปิดใช้งานใน OBS

1. เปิด OBS
2. ไปที่ `Docks > Custom Browser Docks`
3. ตั้งชื่อ Dock เช่น `Bang Fai Timer`
4. ใส่ URL หรือ path ไปที่ `PepsLive_BangFai_Timer_Dock.html`
5. กด Apply

## ฟีเจอร์หลัก

- จับเวลาแบบ decimal precision ตั้งแต่ 0-4 ตำแหน่ง
- ปุ่มเริ่มจับเวลา, หยุดเวลา, รีเซ็ต, ปลดล็อก, บันทึกเวลา และบั้งไฟถัดไป
- Sync ค่าไป OBS WebSocket
- สร้าง OBS Text/Media Sources สำหรับงานบั้งไฟ
- Stop Animation / Record FX / Ready FX
- Label 1-5 สำหรับส่งข้อความขึ้น OBS
- Mobile Remote ผ่าน QR Code โดยใช้ PeerJS และ webhook fallback
- Mobile Remote แก้ Run No, Rocket Name, Status และ Labels ได้ พร้อมข้อความยืนยันกลับที่มือถือหลัง Dock ทำคำสั่งสำเร็จ
- Mobile Remote แสดงเวลาไหลลื่นขึ้น และมี vibration/sound เมื่อ STOP หรือ RESET สำเร็จ
- Preset ข้อความประกาศ เช่น `พร้อมยิง`, `รอกรรมการ`, `ยกเลิก`, `ผ่าน`
- เชื่อม Google Sheet ผ่าน Apps Script เพื่อโหลดรายชื่อบั้งไฟและบันทึกเวลาลงชีต
- History, Copy ล่าสุด, Export CSV

## OBS Sources

Text Sources:

```text
PEPS_BF_Timer
PEPS_BF_FinalTime
PEPS_BF_Status
PEPS_BF_RunNo
PEPS_BF_RocketName
PEPS_BF_Label1
PEPS_BF_Label2
PEPS_BF_Label3
PEPS_BF_Label4
PEPS_BF_Label5
PEPS_BF_CommandBus
```

Media / FX Sources:

```text
PEPS_BF_StopFX
PEPS_BF_RecordFX
PEPS_BF_ReadyFX
```

## Webhook / Mobile Remote

ถ้าต้องการ fallback สำหรับ Mobile Remote ให้ใช้ Apps Script ในไฟล์:

```text
bridge/google_apps_script_save_result.gs
```

BangFai ใช้ action กลุ่ม `remoteSend`, `remotePoll`, `remoteStateSet`, `remoteStateGet`, `remotePing`, `sheetListRuns`, และ `sheetSaveResult`

## Google Sheet / Apps Script

ในหน้า `ตั้งค่า` ของ Dock มีปุ่ม:

- `โหลดแม่แบบ Excel` สำหรับไฟล์ `sample_sheet/PepsLive_BangFai_Timer_Template.xlsx`
- `โหลด Apps Script` สำหรับไฟล์ `bridge/google_apps_script_save_result.gs`
- `ติดตั้ง/ซ่อม Sheet` เพื่อสร้างหัวตารางที่จำเป็น
- `โหลดรายชื่อบั้งไฟ` เพื่อใช้กับปุ่ม `บั้งไฟถัดไป`

ชีตหลักคือ `BangFaiRuns` สำหรับรายชื่อบั้งไฟ และ `BangFaiResults` สำหรับประวัติผลเวลาที่บันทึก

## ตรวจ syntax

```powershell
node scripts/check-syntax.js
```

คำสั่งนี้ตรวจ inline script ของ `PepsLive_BangFai_Timer_Dock.html` และ Apps Script webhook ที่ยังจำเป็นกับ remote fallback
