/*
 * app.js: simple BLE connect application
 *
 * This application uses Web Bluetooth API.
 * Supporting OS and browsers are listed in the link below.
 * https://github.com/WebBluetoothCG/web-bluetooth/blob/master/implementation-status.md
 */

const textDevNameLe = document.getElementById('textDevNameLe');
const textTempLe = document.getElementById('textTempLe');
const textHumidLe = document.getElementById('textHumidLe');
const textBattLe = document.getElementById('textBattLe');
const textTimeLe = document.getElementById('textTimeLe');
const textGetDataStatus = document.getElementById('text-get-data-status');
const textClearEEPROMStatus = document.getElementById('text-clear-eeprom-status');

const alertBox = document.getElementById('alertBox');
const alertMessage = document.getElementById('alertMessage');

const buttonConnect = document.querySelectorAll('#ble-connect-button');
const buttonDisconnect = document.querySelectorAll('#ble-disconnect-button');
const textUniqueName = document.querySelectorAll('#textUniqueName');
const textFWVersion = document.querySelectorAll('#textFWVersion');

const buttonGetData = document.getElementById('ble-get-button');
const buttonLescan = document.getElementById('ble-lescan-button');
const buttonLestop = document.getElementById('ble-lestop-button');

const alertController = document.getElementById('alert-controller');
const buttonCheckWake = document.getElementById('check-wake-button');
const buttonCheckSleep = document.getElementById('check-sleep-button');
const buttonCheckSens = document.getElementById('check-sens-button');
const buttonCheckSave = document.getElementById('check-save-button');
const buttonCheckDeviceName = document.getElementById('check-device-name-button');
const buttonCheckAll = document.getElementById('check-all-button');
const buttonClearEEPROM = document.getElementById('clear-eeprom-button');
const buttonSubmitWake = document.getElementById('submit-wake-button');
const buttonSubmitSleep = document.getElementById('submit-sleep-button');
const buttonSubmitSens = document.getElementById('submit-sens-button');
const buttonSubmitSave = document.getElementById('submit-save-button');
const buttonSubmitDeviceName = document.getElementById('submit-device-name-button');
const buttonSubmitAll = document.getElementById('submit-all-button');
const inputWakeText = document.getElementById('wake-text-input');
const inputSleepText = document.getElementById('sleep-text-input');
const inputSensText = document.getElementById('sens-text-input');
const inputSaveText = document.getElementById('save-text-input');
const inputDeviceNameText = document.getElementById('device-name-input');

const buttonSetTime = document.getElementById('set-time-button');
const buttonDownload = document.getElementById('button-download');

const inputSheetsUrl = document.getElementById('sheets-url-input');
const buttonSaveurl = document.getElementById('save-url-button');

const buttonTest = document.getElementById('btn-test')

let leafony;
let chartTemp, chartIlum, chartBatt;
let arrayTemp, arrayHumd, arrayIlum, arrayBatt;
let arrayTime;
let dataCount;
let deviceName;

let stateRecv; // string

// UI state is separate from the firmware's command/response state.
let uiPhase = 'idle';
let bluetoothSupported = false;
let scanning = false;
let scanPending = false;
let dataReady = false;
let commandTimer;
let setupTimers = [];
let connectionEpoch = 0;
let intentionalDisconnect = false;
let connectAttempt = 0;
let measuredInterval = null;
let dataDeviceName;
let alertCopy;
const noSleep = typeof NoSleep === 'function' ? new NoSleep() : { enable() {}, disable() {} };
const translate = (ja, en) => document.getElementById('languageSelect').value === 'en' ? en : ja;
const commandControls = [buttonGetData, buttonCheckWake, buttonCheckSleep, buttonCheckSens,
  buttonCheckSave, buttonCheckDeviceName, buttonSubmitWake, buttonSubmitSleep,
  buttonSubmitSens, buttonSubmitSave, buttonSubmitDeviceName, buttonClearEEPROM,
  inputDeviceNameText, inputSleepText];

function showAlert(ja, en) {
  alertCopy = [ja, en];
  alertMessage.textContent = translate(ja, en);
  alertBox.hidden = false;
}
function clearAlert() { alertCopy = null; alertBox.hidden = true; }
function validInterval() { return /^\d+$/.test(inputSleepText.value) && Number(inputSleepText.value) >= 60 && Number(inputSleepText.value) <= 65535; }
function refreshDemoUi() {
  const ready = uiPhase === 'connected';
  const busy = stateRecv && stateRecv !== 'main';
  const connecting = uiPhase === 'connecting' || uiPhase === 'preparing';
  for (const button of buttonConnect) {
    button.hidden = ready || uiPhase === 'receiving';
    button.disabled = !bluetoothSupported || connecting || scanning || scanPending;
    button.textContent = connecting ? translate('接続を待っています…', 'Connecting…') : translate('接続する', 'Connect');
  }
  for (const button of buttonDisconnect) {
    button.disabled = !(ready || uiPhase === 'receiving');
    button.textContent = uiPhase === 'receiving' ? translate('読み取りを中止して切断する', 'Cancel transfer and disconnect') : translate('切断して記録を始める', 'Disconnect to start recording');
  }
  for (const control of commandControls) control.disabled = !ready || Boolean(busy);
  buttonSubmitSleep.disabled = !ready || Boolean(busy) || !validInterval();
  buttonSubmitDeviceName.disabled = !ready || Boolean(busy) || !/^[a-zA-Z0-9]{1,5}$/.test(inputDeviceNameText.value);
  buttonDownload.disabled = !dataReady;
  document.getElementById('measurement-interval').textContent = measuredInterval === null ? '—' : measuredInterval + translate(' 秒', ' seconds');
  buttonGetData.textContent = uiPhase === 'receiving' ? translate('記録を読み取り中…', 'Reading stored data…') : translate('記録を読み取る（Get Data）', 'Read stored data (Get Data)');
  const phases = {
    idle: [translate('未接続', 'Not connected'), translate('Leafonyを接続待ちにして、接続ボタンを押してください。', 'Put Leafony in its connection window, then select Connect.')],
    unsupported: [translate('この環境では接続できません', 'Bluetooth connection unavailable'), translate('Web Bluetoothに対応したブラウザで、HTTPSのページを開いてください。OSのBluetooth設定とブラウザの使用許可も確認してください。', 'Open this HTTPS page in a browser with Web Bluetooth. Check Bluetooth settings and browser permissions.')],
    connecting: [translate('接続待ち', 'Waiting to connect'), translate('機器の選択画面で、Leaf_で始まる名前を選んでください。', 'Choose your Leaf_ device in the browser dialog.')],
    preparing: [translate('接続の準備中', 'Preparing the connection'), translate('Leafonyの通信と時刻を準備しています。少しお待ちください。', 'Preparing communication and setting the clock. Please wait.')],
    connected: [translate('接続済み', 'Connected'), translate('測定間隔を確認し、切断すると本体での記録が始まります。記録済みのデータを読む場合は手順4へ進みます。', 'Check the interval, then disconnect to record. To read existing data, go to step 4.')],
    recording: [translate('記録を待っています（切断中）', 'Waiting for readings (disconnected)'), translate('電源を入れたまま測定間隔以上待ち、もう一度振って再接続してください。', 'Leave Leafony powered on for at least one interval, then shake it and reconnect.')],
    receiving: [translate('記録を読み取り中', 'Reading stored data'), translate('読み取りが終わるまで、Leafonyの電源を切らずにお待ちください。', 'Keep Leafony powered on until the transfer finishes.')],
    complete: [translate('読み取り完了（切断済み）', 'Transfer complete (disconnected)'), translate('下のグラフで確認できます。新しい記録を読むときは、もう一度接続してください。', 'See your graph below. Connect again to read newer data.')],
    cancelled: [translate('接続していません', 'Not connected'), translate('機器の選択をキャンセルしました。準備できたら、もう一度接続できます。', 'Device selection was cancelled. Select Connect when you are ready.')],
  };
  const phase = phases[uiPhase] || phases.idle;
  document.getElementById('connection-status').textContent = phase[0];
  document.getElementById('connection-message').textContent = phase[1];
  document.getElementById('logger-state').textContent = uiPhase === 'recording' ? phase[1] : '';
  const scanSupported = bluetoothSupported && typeof navigator.bluetooth.requestLEScan === 'function';
  buttonLescan.disabled = !scanSupported || ready || connecting || scanPending || uiPhase === 'receiving';
  buttonLescan.hidden = scanning;
  buttonLestop.hidden = !scanning;
  buttonLescan.textContent = translate('スキャンする', 'Scan beacons');
  buttonLestop.textContent = translate('スキャンを止める', 'Stop scanning');
  document.getElementById('scan-support').textContent = scanSupported
    ? translate('接続を切った状態で使います。スキャン中は画面がスリープしないようにします。', 'Use while disconnected. The app tries to keep the screen awake during scanning.')
    : translate('このブラウザではビーコンスキャンを利用できません。上の接続・記録・グラフ表示とは別の機能です。', 'Beacon scanning is unavailable in this browser. It is separate from connection, recording and graphs above.');
  if (alertCopy) alertMessage.textContent = translate(...alertCopy);
}
function finishCommand() { clearTimeout(commandTimer); stateRecv = 'main'; refreshDemoUi(); }
function watchCommand() {
  clearTimeout(commandTimer);
  commandTimer = setTimeout(() => {
    const wasReceiving = uiPhase === 'receiving';
    finishCommand();
    showAlert('応答を受け取れませんでした。接続し直して、もう一度操作してください。', 'No response received. Reconnect and try again.');
    if (wasReceiving) { uiPhase = 'idle'; leafony.disconnect(); }
    refreshDemoUi();
  }, 30000);
}

window.onload = async function () {
  stateRecv = 'main';
  initChart();
  leafony = new Leafony();
  bluetoothSupported = window.isSecureContext !== false && Boolean(navigator.bluetooth && navigator.bluetooth.requestDevice);
  uiPhase = bluetoothSupported ? 'idle' : 'unsupported';
  refreshDemoUi();
  leafony.onConnected(function (uniqueName) {
    const epoch = connectionEpoch;
    uiPhase = 'preparing';
    refreshDemoUi();
    setupTimers.push(setTimeout(async () => {
      if (epoch !== connectionEpoch || !leafony.isConnected()) return;
      if (!await setTimestamp()) { leafony.disconnect(); return; }
      if (epoch !== connectionEpoch || !leafony.isConnected()) return;
      for (const text of textUniqueName) text.innerText = uniqueName;
      deviceName = uniqueName;
      uiPhase = 'connected';
      refreshDemoUi();
      setupTimers.push(setTimeout(() => { if (epoch === connectionEpoch) checkVersion(); }, 1500));
    }, 1500));
  });
  leafony.onAdvertisementReceived(onAdvertisementReceived);
  leafony.onStateChange(onStateChange);
  leafony.onDisconnected(onDisconnected);
  try { inputSheetsUrl.value = localStorage.getItem('sheetsurl') || ''; } catch (_) { inputSheetsUrl.value = ''; }
  if (bluetoothSupported) {
    try {
      if (!await leafony.getBleAvailability() && uiPhase === 'idle') showAlert('Bluetoothを利用できません。OSのBluetooth設定を確認してから、接続を試してください。', 'Bluetooth is unavailable. Check your system settings, then try Connect.');
    } catch (_) { /* requestDevice still provides a useful browser error if availability cannot be read. */ }
  }
};

buttonDownload.addEventListener('click', () => {
  if (!dataReady) return;
  const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
  let csvText = 'Device Name,Time,Temperature,Humidity,Illuminance,Battery Voltage\n';
  for (let i = 1; i < arrayTemp.length; i++) csvText += dataDeviceName + ',' + arrayTime[i] + ',' + arrayTemp[i] + ',' + arrayHumd[i] + ',' + arrayIlum[i] + ',' + arrayBatt[i] + '\n';
  const url = window.URL.createObjectURL(new Blob([bom, csvText], { type: 'text/csv' }));
  const downloader = document.getElementById('downloader');
  downloader.download = 'data.csv'; downloader.href = url; downloader.click();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
});
for (const button of buttonConnect) button.addEventListener('click', async () => {
  if (!bluetoothSupported || scanning || ['connecting', 'preparing', 'connected', 'receiving'].includes(uiPhase)) return;
  const attempt = ++connectAttempt;
  clearAlert(); connectionEpoch += 1; measuredInterval = null; inputSleepText.value = ''; inputDeviceNameText.value = ''; uiPhase = 'connecting'; refreshDemoUi();
  leafony.disableSleep();
  let connected = false;
  try { connected = await leafony.connect(); } catch (_) { /* Restore controls below. */ }
  if (attempt !== connectAttempt) return;
  if (!connected) {
    const error = leafony.getLastError ? leafony.getLastError() : null;
    uiPhase = error && error.name === 'NotFoundError' ? 'cancelled' : 'idle';
    if (uiPhase !== 'cancelled') showAlert('接続できませんでした。Leafonyをもう一度振り、接続待ちの間に選び直してください。Bluetoothの使用許可も確認してください。', 'Could not connect. Shake Leafony and choose it during the connection window. Check Bluetooth permissions too.');
    refreshDemoUi();
  }
});
for (const button of buttonDisconnect) button.addEventListener('click', () => {
  intentionalDisconnect = true;
  leafony.disconnect();
});
buttonGetData.addEventListener('click', () => {
  if (uiPhase !== 'connected' || stateRecv !== 'main') return;
  clearAlert(); initChart(); dataCount = 0; dataReady = false; dataDeviceName = deviceName;
  document.getElementById('data-results').hidden = true;
  document.getElementById('data-empty').hidden = false;
  uiPhase = 'receiving'; stateRecv = 'getData';
  textGetDataStatus.innerText = translate('応答を待っています…', 'Waiting for a response…');
  refreshDemoUi(); sendCommand('getData');
});
buttonLescan.addEventListener('click', async () => {
  if (buttonLescan.disabled) return;
  clearAlert(); scanPending = true; refreshDemoUi();
  const started = await leafony.lescan();
  scanPending = false; scanning = Boolean(started);
  if (scanning) { try { await noSleep.enable(); } catch (_) {} }
  else showAlert('スキャンを開始していません。許可を確認し、必要なときにもう一度お試しください。', 'Scanning did not start. Check permission and try again when needed.');
  refreshDemoUi();
});
buttonLestop.addEventListener('click', () => { leafony.lestop(); noSleep.disable(); scanning = false; refreshDemoUi(); });

/**
 * Wake time check button
 */
buttonCheckWake.addEventListener('click', function () {
  stateRecv = "checkWake";
  sendCommand('getWake');
});


/**
 * Sleep time check button
 */
buttonCheckSleep.addEventListener('click', function () {
  stateRecv = "checkSleep";
  sendCommand('getSleep');
});

/**
 * Sens frequency check button
 */
buttonCheckSens.addEventListener('click', function () {
  stateRecv = "checkSens";
  sendCommand('getSensFreq');
});


/**
 * Save frequency check button
 */
buttonCheckSave.addEventListener('click', function () {
  stateRecv = "checkSave";
  sendCommand('getSaveFreq');
});


/**
 * Device Name check button
 */
buttonCheckDeviceName.addEventListener('click', function () {
  stateRecv = "checkDeviceName";
  sendCommand('getDevName');
});

/**
 * Wake time submit button
 */
buttonSubmitWake.addEventListener('click', function () {
  if (!inputWakeText.value) {
    return;
  }
  sendCommand('setWake ' + inputWakeText.value);
});


/**
 * Sleep time submit button
 */
buttonSubmitSleep.addEventListener('click', function () {
  // Keep the firmware's supported interval range.
  if (!validInterval()) {
    return;
  }
  sendCommand('setSleep ' + inputSleepText.value);
});

inputSleepText.addEventListener('input', () => {
  inputSleepText.classList.toggle('is-invalid', !validInterval());
  refreshDemoUi();
});

/**
 * Sens frequency submit button
 */
buttonSubmitSens.addEventListener('click', function () {
  if (!inputSensText.value) {
    return;
  }
  sendCommand('setSensFreq ' + inputSensText.value);
});


/**
 * Save frequency submit button
 */
buttonSubmitSave.addEventListener('click', function () {
  if (!inputSaveText.value) {
    return;
  }
  sendCommand('setSaveFreq ' + inputSaveText.value);
});


/**
 * Save frequency submit button
 */
buttonSubmitDeviceName.addEventListener('click', function () {
  if (!/^[a-zA-Z0-9]{1,5}$/.test(inputDeviceNameText.value)) {
    return;
  }
  sendCommand('setDevName ' + inputDeviceNameText.value);
});


inputDeviceNameText.addEventListener('input', () => {
  inputDeviceNameText.classList.toggle('is-invalid', !/^[a-zA-Z0-9]{1,5}$/.test(inputDeviceNameText.value));
  refreshDemoUi();
});

/**
 * Wake time check button
 */
buttonClearEEPROM.addEventListener('click', function () {
  if (!window.confirm(translate('本体の記録をすべて消去します。元に戻せません。続けますか？', 'Erase all stored readings? This cannot be undone.'))) return;
  textClearEEPROMStatus.innerText = translate('消去の応答を待っています…', 'Waiting for erase response…');
  stateRecv = "clearEEPROM";
  sendCommand('clearEEPROM');
});

/**
 * Initialize Charts
 */
function initChart() {
  arrayTime = ['times', new Date(0)];
  arrayTemp = ['Temperature', 0];
  arrayHumd = ['Humidity', 0];
  arrayIlum = ['Illuminance', 0];
  arrayBatt = ['Battery', 0];

  if (chartTemp) chartTemp.destroy();
  if (chartIlum) chartIlum.destroy();
  if (chartBatt) chartBatt.destroy();
  chartTemp = chartIlum = chartBatt = null;
  if (typeof c3 === 'undefined') return;

  chartTemp = c3.generate({
    bindto: '#chart-temp',
    data: {
      x: 'times',
      xFormat: '%Y/%m/%d %H:%M:%S',
      columns: [
        arrayTime,
        arrayTemp,
        arrayHumd,
      ],
      axes: {
        Humidity: 'y2'
      },
    },
    axis: {
      x: {
        type: 'timeseries',
        localtime: true,
        tick: {
          format: '%Y/%m/%d %H:%M:%S',
          rotate: -50,
          multiline: false,
          count: 10,
          culling: {
            max: 10,
          },
          height: 130,
          outer: false,
        },
        // min: new Date(2021, 03, 04, 10, 00, 0, 0),
        // max: new Date(2021, 03, 06, 10, 00, 0, 0),
      },
      y: {
        max: 40,
        min: -10,
        label: {
          text: 'Temperature (℃)',
          position: 'outer-middle',
        }
      },
      y2: {
        show: true,
        max: 100,
        min: 0,
        label: {
          text: 'Humidity (%)',
          position: 'outer-middle',
        }
      }
    },
  });

  chartIlum = c3.generate({
    bindto: '#chart-ilum',
    data: {
      x: 'times',
      xFormat: '%Y/%m/%d %H:%M:%S',
      columns: [
        arrayTime,
        arrayIlum,
      ],
      colors: {
        Illuminance: '#ff9896'
      }
    },
    axis: {
      x: {
        type: 'timeseries',
        localtime: true,
        tick: {
          format: '%Y/%m/%d %H:%M:%S',
          rotate: -50,
          multiline: false,
          count: 10,
          culling: {
            max: 10,
          },
          height: 130,
          outer: false,
        },
      },
      y: {
        max: 10000,
        min: 0,
        label: {
          text: 'Illuminance (lux)',
          position: 'outer-middle',
        }
      }
    },

  });

  chartBatt = c3.generate({
    bindto: '#chart-batt',
    data: {
      x: 'times',
      xFormat: '%Y/%m/%d %H:%M:%S',
      columns: [
        arrayTime,
        arrayBatt,
      ],
      colors: {
        Battery: '#2ca02c'
      }
    },
    axis: {
      x: {
        type: 'timeseries',
        localtime: true,
        tick: {
          format: '%Y/%m/%d %H:%M:%S',
          rotate: -50,
          multiline: false,
          count: 10,
          culling: {
            max: 10,
          },
          height: 130,
          outer: false,
        },
      },
      y: {
        max: 4,
        min: 0,
        label: {
          text: 'Battery Voltage (V)',
          position: 'outer-middle',
        }
      }
    }
  });
}


/**
 * Update charts
 * @param {*} state: received ble state from onStateChange handler
 */
function decodeData(state) {
  // Decode received data
  const data = new Uint8Array(state.data.buffer);
  const temp = (data[0] * 256.0 + data[1]) / 256.0;
  const humd = (data[2] * 256.0 + data[3]) / 256.0;
  const illm = data[4] * 256.0 + data[5];
  const batt = (data[6] * 256.0 + data[7]) / 256.0;

  const unixtime = new Uint32Array(state.data.buffer)[2];
  const time = new Date(unixtime * 1000);
  const str_time = time.getFullYear()
    + '/' + ('0' + (time.getMonth() + 1)).slice(-2)
    + '/' + ('0' + time.getDate()).slice(-2)
    + ' ' + ('0' + time.getHours()).slice(-2)
    + ':' + ('0' + time.getMinutes()).slice(-2)
    + ':' + ('0' + time.getSeconds()).slice(-2);
  // console.log(str_time, unixtime, temp, humd, illm, batt);

  // Append sensors values to array
  const min_date = new Date(2021, 1, 1);
  const max_date = new Date();
  if (time.getTime() > min_date.getTime() && time.getTime() <= max_date.getTime()) {
    arrayTime.push(str_time);
    arrayTemp.push(temp);
    arrayHumd.push(humd);
    arrayIlum.push(illm);
    arrayBatt.push(batt);
  }
}

const drawChart = () => {
  // グラフに最初から登録しているunixtime=0のデータを消す
  arrayTime.splice(1, 1);
  arrayTemp.splice(1, 1);
  arrayHumd.splice(1, 1);
  arrayIlum.splice(1, 1);
  arrayBatt.splice(1, 1);

  document.getElementById('data-results').hidden = false;
  if (!chartTemp) {
    showAlert('この環境ではグラフを表示できません。取得した記録はCSVで保存できます。', 'Charts are unavailable here. You can save the retrieved readings as CSV.');
    return;
  }
  // Resize after revealing the chart container.
  for (const chart of [chartTemp, chartIlum, chartBatt]) chart.resize();
  // Update charts
  chartTemp.load({
    columns: [
      arrayTime,
      arrayTemp,
      arrayHumd,
    ]
  });

  chartIlum.load({
    columns: [
      arrayTime,
      arrayIlum,
    ]
  });

  chartBatt.load({
    columns: [
      arrayTime,
      arrayBatt,
    ]
  });
};

/**
 * This function is called when bluetooth reveice data.
 * @param {*} state : received buffer
 */
function onStateChange(state) {
  let data = new Uint8Array(state.data.buffer);
  let recv = new TextDecoder('utf-8').decode(data);

  if (stateRecv === 'checkVersion') {
    // inputVersionText.value = recv;
    for (let i=0; i<textFWVersion.length; i++) {
      textFWVersion[i].innerText = recv;
    }
    stateRecv = 'main';
  }
  else if (stateRecv === 'checkSleep') {
    inputSleepText.value = parseInt(recv);
    measuredInterval = parseInt(recv);
    stateRecv = 'main';
  }
  else if (stateRecv === 'checkWake') {
    inputWakeText.value = parseInt(recv);
    stateRecv = 'main';
  }
  else if (stateRecv === 'checkSens') {
    inputSensText.value = parseInt(recv);
    stateRecv = 'main';
  }
  else if (stateRecv === 'checkSave') {
    inputSaveText.value = parseInt(recv);
    stateRecv = 'main';
  }
  else if (stateRecv === 'checkDeviceName') {
    inputDeviceNameText.value = recv.slice(5); // remove "Leaf_"
    stateRecv = 'main';
  }
  else if (stateRecv === 'checkAll') {
    stateRecv = 'main';
  }
  else if (stateRecv === 'clearEEPROM') {
    if (recv === 'finish') {
      console.log('clearEEPROM Finished!')
      textClearEEPROMStatus.innerText = translate('記録をすべて消去しました。', 'All stored readings were erased.');
      leafony.disconnect(); // Automatically disconnect from Leafony.
      stateRecv = 'main';
    } else {
      textClearEEPROMStatus.innerText = translate(`${parseInt(recv)} / 2040バイトを消去しました。`, `${parseInt(recv)} / 2040 bytes erased.`);
      watchCommand();
    }
  }
  else if (stateRecv === 'getData'){
    if (recv === 'finish') {
      console.log('getData Finished!');
      dataReady = arrayTemp.length > 2;
      if (dataReady) {
        drawChart();
        document.getElementById('data-empty').hidden = true;
        textGetDataStatus.innerText = translate(`${arrayTemp.length - 1}件の記録を読み取りました。`, `Read ${arrayTemp.length - 1} stored readings.`);
      } else {
        textGetDataStatus.innerText = translate('表示できる記録がありません。電源を入れたまま切断し、測定間隔以上待ってから再接続してください。', 'No readings to display. Disconnect, leave Leafony powered on for at least one interval, then reconnect.');
      }
      stateRecv = 'main';
      uiPhase = dataReady ? 'complete' : 'recording';
      leafony.disconnect(); // Automatically disconnect from Leafony.
      refreshDemoUi();
    }
    else {
      dataCount += 1;
      textGetDataStatus.innerText = translate(`${dataCount} / 最大169件を読み取り中…`, `Receiving ${dataCount} / up to 169 readings…`);
      decodeData(state);
      watchCommand();
    }
  }
  else if (stateRecv === 'main') {
    console.error('Main state does not have any process.')
  }
  else {
    console.error('Invalid state.')
  }
  if (stateRecv === 'main') { clearTimeout(commandTimer); refreshDemoUi(); }
}

/**
 * This function is called when Bluetooth receives advertising packet.
 * @param {*} state 
 */
async function onAdvertisementReceived(devname, state) {
  textDevNameLe.innerText = devname;

  const data = new Uint8Array(state);
  const temp = ((data[0] << 8) + data[1]) / 256;
  const humd = ((data[2] << 8) + data[3]) / 256;
  // const illm = (data[4] << 8) + data[5];
  const batt = ((data[4] << 8) + data[5]) / 256;

  textTempLe.innerText = `${parseInt(temp)} ℃`;
  textHumidLe.innerText = `${parseInt(humd)} %`;
  textBattLe.innerText = `${parseFloat(batt).toFixed(2)} V`;

  textTimeLe.innerText = 'Last Update: ' + new Date().toTimeString();
  console.log(`onAdvertisementReceived: ${devname}, ${state}`);

  // Google Sheets Url is set in the localStorage:
  const sheetsurl = inputSheetsUrl.value; 
  if (sheetsurl) {
    try {
      await axios.get(sheetsurl, {
        params: {
          UniqueID: devname,
          temperature: parseInt(temp),
          humidity: parseInt(humd),
          battery: parseFloat(batt).toFixed(2)
        }
      });
    }
    catch (err) {
      console.error(err);
    }
  }
}

/**
 * This function is called when Bluetooth is disconnected.
 * @param {*} state 
 */
function onDisconnected(state) {
  connectionEpoch += 1;
  setupTimers.forEach(clearTimeout); setupTimers = [];
  clearTimeout(commandTimer);
  const interrupted = uiPhase === 'receiving';
  if (interrupted) {
    textGetDataStatus.innerText = translate('読み取りを中止しました。接続し直して、記録をもう一度読み取ってください。', 'Transfer interrupted. Reconnect and read stored data again.');
    dataReady = false;
  }
  if (uiPhase !== 'complete' && uiPhase !== 'recording') uiPhase = intentionalDisconnect && !interrupted ? 'recording' : 'idle';
  intentionalDisconnect = false;
  stateRecv = 'main';
  for (const text of textUniqueName) text.innerText = '';
  for (const text of textFWVersion) text.innerText = '—';
  refreshDemoUi();
}

/** Send the existing firmware command, while recovering UI controls on failure. */
const sendCommand = async (command) => {
  if (!leafony || !leafony.isConnected()) {
    showAlert('接続が切れています。手順1から接続し直してください。', 'Not connected. Reconnect in step 1.');
    finishCommand(); return false;
  }
  refreshDemoUi();
  try {
    await leafony.sendCommand(command);
    if (stateRecv !== 'main') watchCommand();
    return true;
  } catch (_) {
    const wasReceiving = uiPhase === 'receiving';
    showAlert('操作を送信できませんでした。Leafonyの電源と距離を確認し、接続し直してください。', 'Could not send the command. Check power and distance, then reconnect.');
    finishCommand();
    if (wasReceiving) leafony.disconnect();
    refreshDemoUi(); return false;
  }
}

/**
 * Get Hex Timestamp Value
 */
const timeStamp = () => {
  let now = new Date();
  const timestamp = Math.floor(now.getTime() / 1000);
  return timestamp;
}

/**
 * Set Timestamp
 */
const setTimestamp = async () => {
  return await sendCommand('setTime ' + timeStamp());
}

/**
 * Firmware Version Check
 */
const checkVersion = async () => {
  if (uiPhase !== 'connected') return;
  if (stateRecv !== 'main') { setupTimers.push(setTimeout(checkVersion, 500)); return; }
  stateRecv = 'checkVersion';
  await sendCommand('version');
}

/**
 * 
 */
buttonSaveurl.addEventListener('click', async () => {
  try {
    localStorage.setItem('sheetsurl', inputSheetsUrl.value);
    document.getElementById('sheets-status').textContent = translate('送信先を保存しました。', 'Destination saved.');
  } catch (_) {
    showAlert('このブラウザでは送信先を保存できません。保存の許可を確認してください。', 'Cannot save the destination. Check browser storage permissions.');
  }
});