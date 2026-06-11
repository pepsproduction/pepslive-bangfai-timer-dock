# PepsLive Bang Fai Timer Dock

`PepsLive Bang Fai Timer Dock` คือ OBS Custom Browser Dock สำหรับจับเวลาบั้งไฟโดยเฉพาะ แสดงเวลาเป็นวินาทีล้วน เช่น `60.000`

## เปิดใช้งานใน OBS Custom Browser Dock

1. เปิด OBS
2. ไปที่ `Docks > Custom Browser Docks`
3. ตั้งชื่อ Dock เช่น `Bang Fai Timer`
4. ใส่ URL หรือ path ไปที่ `PepsLive_BangFai_Timer_Dock.html`
5. กด Apply

## ต่อ OBS WebSocket

1. ใน OBS เปิด `Tools > WebSocket Server Settings`
2. เปิด `Enable WebSocket server`
3. ใช้ port ปกติ `4455`
4. ใน Dock กด `ตั้งค่า`
5. ตั้งค่า `WebSocket URL` เป็น `ws://127.0.0.1:4455`
6. ใส่ Password ถ้า OBS ตั้งรหัสไว้
7. กด `เชื่อม OBS`

ถ้า OBS ไม่เชื่อมต่อ Dock ยังจับเวลาได้ตามปกติ แต่ปุ่มที่ต้องสั่ง OBS เช่น `ซิงก์ OBS`, `แสดง/ซ่อนข้อความ`, `ทดสอบ STOP FX`, และการสร้าง Source จะเตือนแทน

## Decimal Precision

Dock ใช้ `performance.now()` เพื่อคำนวณเวลาจริง แล้วแสดงผลด้วย `elapsedMs / 1000`

| Precision | ตัวอย่าง |
| --- | --- |
| 0 | `60` |
| 1 | `60.0` |
| 2 | `60.00` |
| 3 | `60.000` |
| 4 | `60.0000` |

ค่าเริ่มต้นคือ `3` และเวลาเริ่มต้นคือ `0.000`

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

## Stop Animation

1. สร้าง `PEPS_BF_StopFX`
2. ตั้ง source เป็น Media Source ใน OBS
3. ใน Dock ไปที่ `ตั้งค่า > เอฟเฟกต์ตอน STOP`
4. เปิด `เปิดเอฟเฟกต์ตอนหยุดเวลา`
5. ตั้ง `Source เอฟเฟกต์ STOP` เป็น `PEPS_BF_StopFX`
6. กด `ทดสอบ STOP FX`

เมื่อกด STOP สำเร็จ Dock จะล็อกเวลา, sync OBS, บันทึก History และพยายาม restart media ก่อน show source

## Mobile Remote

1. เปิด Dock หลักไว้ใน OBS หรือ browser
2. กด `รีโมตมือถือ`
3. Dock จะสร้าง room code และ QR Code
4. สแกน QR ด้วยมือถือ
5. มือถือจะเปิด URL แบบ `?remote=1&room=xxxxxx`

Mobile Remote ใช้ PeerJS direct mode ก่อน ถ้าตั้ง Apps Script Webhook URL ไว้ จะใช้ webhook เป็น fallback ได้

เวลาในมือถือจะเดินเองด้วย `requestAnimationFrame` จาก snapshot ล่าสุดของ Dock เพื่อให้ตัวเลขไหลลื่นขึ้น แม้ state จะถูก sync เป็นรอบ ๆ

เมื่อคำสั่ง `STOP`, `RESET`, `บั้งไฟถัดไป` หรือ `บันทึกเวลา` สำเร็จ มือถือจะพยายามสั่นและเล่นเสียงสั้น ๆ ถ้า browser/เครื่องรองรับ

คำสั่งที่รองรับ:

```text
timerStart
timerStop
timerReset
nextRun
saveTime
timerUnlock
setPrecision
setRunNo
setRocketName
setRunInfo
setStatus
setLabelText
setLabels
applyPreset
showLabel
hideLabel
pulseLabel
syncObs
requestState
testStopFx
```

เมื่อสั่งงานจากมือถือ Dock จะส่งข้อความยืนยันกลับไปที่มือถือ เช่น `รีเซ็ตเวลาแล้ว`, `บันทึกข้อมูลรอบแล้ว`, หรือ `บันทึกข้อความประกาศทั้งหมดแล้ว`

Preset ข้อความประกาศที่มีให้กดเร็ว:

```text
พร้อมยิง
รอกรรมการ
ยกเลิก
ผ่าน
```

## Google Sheet / Apps Script

ในหน้า `ตั้งค่า` มีปุ่มสำหรับงาน Google Sheet:

1. `โหลดแม่แบบ Excel` เพื่อได้ไฟล์ `sample_sheet/PepsLive_BangFai_Timer_Template.xlsx`
2. อัปโหลดไฟล์ Excel เป็น Google Sheet
3. กด `โหลด Apps Script` แล้วนำโค้ดไปวางใน `Extensions > Apps Script`
4. Deploy เป็น Web app โดยตั้งให้คนที่มีลิงก์เรียกใช้ได้
5. นำ Web app URL มาใส่ในช่อง `ลิงก์ Apps Script / Webhook`
6. กด `ติดตั้ง/ซ่อม Sheet` แล้วกด `โหลดรายชื่อบั้งไฟ`

ชีต `BangFaiRuns` ใช้เป็นรายชื่อรอบและทีม ส่วน `BangFaiResults` ใช้เก็บผลเวลาทุกครั้งที่กด `บันทึกเวลา` หรือกด `บั้งไฟถัดไป` หลังมีผลเวลาที่ล็อกแล้ว

## Webhook

ใช้ไฟล์นี้สำหรับ Apps Script fallback:

```text
bridge/google_apps_script_save_result.gs
```

รองรับ action:

```text
remoteOpen
remoteSend
remotePoll
remoteStateSet
remoteStateGet
remotePing
sheetListRuns
sheetSaveResult
setup
```

## History / Export CSV

ทุกครั้งที่ STOP สำเร็จ Dock จะบันทึก history ลง localStorage

CSV columns:

```text
runNo,rocketName,finalTime,precision,elapsedMs,stoppedAt
```

## localStorage keys

```text
pepslive_bangfai_timer_settings_v1
pepslive_bangfai_timer_state_v1
pepslive_bangfai_timer_history_v1
pepslive_bangfai_timer_remote_v1
```
