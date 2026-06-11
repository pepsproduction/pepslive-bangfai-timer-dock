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
4. ใน Dock กด `Settings`
5. ตั้งค่า `WebSocket URL` เป็น `ws://127.0.0.1:4455`
6. ใส่ Password ถ้า OBS ตั้งรหัสไว้
7. กด `Connect`

ถ้า OBS ไม่เชื่อมต่อ Dock ยังจับเวลาได้ตามปกติ แต่ปุ่มที่ต้องสั่ง OBS เช่น `Sync OBS`, `Show/Hide Label`, `Test Stop FX`, และการสร้าง Source จะเตือนแทน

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
3. ใน Dock ไปที่ `Settings > Stop Animation`
4. เปิด `Stop Animation ON`
5. ตั้ง `Stop Animation Source` เป็น `PEPS_BF_StopFX`
6. กด `Test Stop FX`

เมื่อกด STOP สำเร็จ Dock จะล็อกเวลา, sync OBS, บันทึก History และพยายาม restart media ก่อน show source

## Mobile Remote

1. เปิด Dock หลักไว้ใน OBS หรือ browser
2. กด `Mobile Remote`
3. Dock จะสร้าง room code และ QR Code
4. สแกน QR ด้วยมือถือ
5. มือถือจะเปิด URL แบบ `?remote=1&room=xxxxxx`

Mobile Remote ใช้ PeerJS direct mode ก่อน ถ้าตั้ง Apps Script Webhook URL ไว้ จะใช้ webhook เป็น fallback ได้

คำสั่งที่รองรับ:

```text
timerStart
timerStop
timerReset
timerUnlock
setPrecision
setRunNo
setRocketName
setRunInfo
setStatus
setLabelText
setLabels
showLabel
hideLabel
pulseLabel
syncObs
requestState
testStopFx
```

เมื่อสั่งงานจากมือถือ Dock จะส่งข้อความยืนยันกลับไปที่มือถือ เช่น `รีเซ็ตเวลาแล้ว`, `บันทึกข้อมูลรอบแล้ว`, หรือ `บันทึกข้อความประกาศทั้งหมดแล้ว`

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
