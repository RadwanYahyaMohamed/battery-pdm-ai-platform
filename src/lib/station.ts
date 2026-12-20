/**
 * The Pi sends one reading every 5 s: `--interval 5` in the systemd unit
 * /etc/systemd/system/batterypm-sensors.service on rpi5-rig-01.
 */
export const PI_SEND_INTERVAL_S = 5;
/** The station is "Live" only while its newest reading is younger than 3 send intervals. */
export const STATION_TIMEOUT_MS = 3 * PI_SEND_INTERVAL_S * 1000;
