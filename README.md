# Leafony Sample Sketches

Leafonyの各リーフをArduino IDEで動かすためのサンプルスケッチ集です。使い方の解説は [Leafony Docs](https://docs.leafony.com/) にあります。

Arduino sample sketches for Leafony leaves. Step-by-step guides are available at [Leafony Docs](https://docs.leafony.com/en/).

## 使い方

1. [開発環境の設定](https://docs.leafony.com/environment/) に沿って、使うマイコンリーフ用のArduino IDEを準備します。
2. このリポジトリをダウンロード（Code → Download ZIP）するか、`git clone` します。
3. 使いたいスケッチのフォルダにある `.ino` をArduino IDEで開きます。
4. スケッチが必要とするライブラリは [ライブラリ一覧](https://docs.leafony.com/environment/libraries/) と各解説ページで確認してください。

Wi-FiのSSIDやAPNなどを `arduino_secrets.h` に書くスケッチがあります。自分の値を入れたファイルを公開リポジトリにコミットしないよう注意してください。

## スケッチ一覧

「対象マイコン」は解説ページとフォルダ名から分かるものだけを載せています。「—」は解説ページがまだないスケッチです。

| スケッチ | 対象マイコン | 解説ページ |
| --- | --- | --- |
| [4-Sensors_BLE](./4-Sensors_BLE) | AVR | [Web Bluetoothを使ったIoTアプリ入門](https://docs.leafony.com/examples/advanced/avr-mcu/basic/webbluetooth_iot/) |
| [4-Sensors_LCD](./4-Sensors_LCD) | AVR | [センサの値をLCDに表示](https://docs.leafony.com/examples/advanced/avr-mcu/exten/4-sensors_lcd/) |
| [4-Sensors_LCD_BLE](./4-Sensors_LCD_BLE) | — | — |
| [4-Sensors_LoRa_Tx](./4-Sensors_LoRa_Tx) | — | — |
| [4-Sensors_Serial_monitor](./4-Sensors_Serial_monitor) | — | — |
| [Accelerometer](./Accelerometer) | STM32 / AVR / ESP32 | [加速度センサ読み取り](https://docs.leafony.com/examples/beginner/stm32-mcu/basic/accelerometer/)<br>[加速度センサ読み取り](https://docs.leafony.com/examples/beginner/avr-mcu/basic/accelerometer/)<br>[加速度センサ読み取り](https://docs.leafony.com/examples/beginner/esp32-mcu/basic/accelerometer/) |
| [Accelerometer_Interrupt](./Accelerometer_Interrupt) | — | — |
| [BathroomScales_BLE](./BathroomScales_BLE) | AVR | [体重計](https://docs.leafony.com/examples/advanced/avr-mcu/basic/bathroom_scales/) |
| [Battery_Voltage](./Battery_Voltage) | STM32 / AVR | [バッテリ電圧読み取り](https://docs.leafony.com/examples/beginner/stm32-mcu/basic/read_battery/)<br>[バッテリ電圧読み取り](https://docs.leafony.com/examples/beginner/avr-mcu/basic/read_battery/) |
| [Blink](./Blink) | AVR | [LED点滅](https://docs.leafony.com/examples/beginner/avr-mcu/basic/blink/) |
| [esp-at_Leafony](./esp-at_Leafony) | ESP32 | — |
| [ESP32_AP_Touch](./ESP32_AP_Touch) | ESP32 | [Wi-Fi タッチセンサ](https://docs.leafony.com/examples/advanced/esp32-mcu/esp32/wifi_touchsensor/) |
| [ESP32_BLE_Beacon](./ESP32_BLE_Beacon) | ESP32 | [ESP32 BLE Beacon](https://docs.leafony.com/examples/advanced/esp32-mcu/esp32/esp32_ble_beacon/) |
| [ESP32_Button](./ESP32_Button) | ESP32 | [ボタン入力](https://docs.leafony.com/examples/beginner/esp32-mcu/esp32/button/) |
| [ESP32_GoogleSheets](./ESP32_GoogleSheets) | ESP32 | [【過去版】Google Sheets連携のESP32組み立て・設定](https://docs.leafony.com/examples/advanced/esp32-mcu/esp32/esp32_googlesheets_2_old/)<br>[【過去版】ESP32とGoogle Sheetsでセンサデータを記録する](https://docs.leafony.com/examples/advanced/esp32-mcu/esp32/esp32_googlesheets_1_old/) |
| [ESP32_GoogleSheets-DHT22](./ESP32_GoogleSheets-DHT22) | ESP32 | [ESP32でGoogle スプレッドシートにセンサデータを記録・可視化する](https://docs.leafony.com/examples/advanced/esp32-mcu/esp32/esp32_googlesheets_1/) |
| [ESP32_GoogleSheets_4-Sensors](./ESP32_GoogleSheets_4-Sensors) | ESP32 | [ESP32でGoogle スプレッドシートにセンサデータを記録・可視化する](https://docs.leafony.com/examples/advanced/esp32-mcu/esp32/esp32_googlesheets_1/) |
| [ESP32_Human_Sensing](./ESP32_Human_Sensing) | ESP32 | [人感センサ](https://docs.leafony.com/examples/beginner/esp32-mcu/exten/ir_sensor/) |
| [ESP32_LCD-SW_test](./ESP32_LCD-SW_test) | ESP32 | [LCD](https://docs.leafony.com/examples/beginner/esp32-mcu/exten/lcd/) |
| [ESP32_Post_Notify](./ESP32_Post_Notify) | ESP32 | [低電力にポスト投函検出してLINE通知（過去版）](https://docs.leafony.com/examples/advanced/esp32-mcu/esp32/esp32_post_notify/) |
| [ESP32_Sound_Level_Meter](./ESP32_Sound_Level_Meter) | ESP32 | [サウンドレベルメータ](https://docs.leafony.com/examples/beginner/esp32-mcu/exten/sound_level/) |
| [ESP32_Thermo-Hygrometer](./ESP32_Thermo-Hygrometer) | ESP32 | [ESP32で温湿度センサHTS221を読み取る](https://docs.leafony.com/examples/beginner/esp32-mcu/basic/temp_humid_sensors/) |
| [ESP32_toneMelody_Twinkle](./ESP32_toneMelody_Twinkle) | ESP32 | [スピーカ](https://docs.leafony.com/examples/beginner/esp32-mcu/exten/speaker/) |
| [Grove-Camera_microSD](./Grove-Camera_microSD) | AVR | [カメラの撮影](https://docs.leafony.com/examples/advanced/avr-mcu/exten/camera/) |
| [Grove-Ultrasonic_LCD](./Grove-Ultrasonic_LCD) | AVR | [超音波センサで距離測定](https://docs.leafony.com/examples/advanced/avr-mcu/exten/distance_sensor/) |
| [Human_Sensing](./Human_Sensing) | STM32 / AVR | [人感センサ](https://docs.leafony.com/examples/beginner/stm32-mcu/exten/ir_sensor/)<br>[人感センサ](https://docs.leafony.com/examples/beginner/avr-mcu/exten/ir_sensor/) |
| [Illuminance_Meter](./Illuminance_Meter) | STM32 / AVR / ESP32 | [照度センサ読み取り](https://docs.leafony.com/examples/beginner/stm32-mcu/basic/illum_sensor/)<br>[照度センサ読み取り](https://docs.leafony.com/examples/beginner/avr-mcu/basic/illum_sensor/)<br>[照度センサ読み取り](https://docs.leafony.com/examples/beginner/esp32-mcu/basic/illum_sensor/) |
| [LCD-SW_test](./LCD-SW_test) | STM32 / AVR | [LCD](https://docs.leafony.com/examples/beginner/stm32-mcu/exten/lcd/)<br>[LCD](https://docs.leafony.com/examples/beginner/avr-mcu/exten/lcd/) |
| [Leaf_Solar_Test](./Leaf_Solar_Test) | — | — |
| [Leaf_SolarTestBoard_Test](./Leaf_SolarTestBoard_Test) | — | — |
| [LoRa](./LoRa) | AVR | [LoRaを使ってセンサの値を表示](https://docs.leafony.com/examples/advanced/avr-mcu/lora/lora/) |
| [LoRa_Rx_Serial_monitor](./LoRa_Rx_Serial_monitor) | — | — |
| [microSD](./microSD) | — | — |
| [Motor_BLE_demo](./Motor_BLE_demo) | AVR | [AIx1 Motor](https://docs.leafony.com/leaf/io/aix1/)<br>[Motorを使って植木に水やり](https://docs.leafony.com/examples/advanced/avr-mcu/motor/motor_demo/) |
| [PIR_Beep_test](./PIR_Beep_test) | — | — |
| [PIR_Melody_test](./PIR_Melody_test) | AVR | [人の接近を検知しメロディを鳴らす](https://docs.leafony.com/examples/advanced/avr-mcu/exten/pir_melody_test/) |
| [Real_Time_Clock](./Real_Time_Clock) | — | — |
| [Sound_Level_Meter](./Sound_Level_Meter) | STM32 / AVR | [サウンドレベルメータ](https://docs.leafony.com/examples/beginner/stm32-mcu/exten/sound_level/)<br>[サウンドレベルメータ](https://docs.leafony.com/examples/beginner/avr-mcu/exten/sound_level/) |
| [STM32_4-Sensors_BLE](./STM32_4-Sensors_BLE) | STM32 | [STM32で Web Bluetoothを使ったIoTアプリ入門](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_webbluetooth_iot/) |
| [STM32_4-Sensors_upload_tcp](./STM32_4-Sensors_upload_tcp) | STM32 | [LTE-Mを使ったAWS IoTサービス（仕掛中）](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/lte-m_aws_1/) |
| [STM32_4-Sensors_upload_tcp_docomo](./STM32_4-Sensors_upload_tcp_docomo) | STM32 | — |
| [STM32_4-Sensors_upload_udp](./STM32_4-Sensors_upload_udp) | STM32 | [LTE-Mを使ったAWS IoTサービス（仕掛中）](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/lte-m_aws_1/) |
| [STM32_CheckFirmwareVersion](./STM32_CheckFirmwareVersion) | STM32 | [AC06 Wi-Fi Mary（生産終了）](https://docs.leafony.com/leaf/communication/ac06/) |
| [STM32_EEPROM_TEST](./STM32_EEPROM_TEST) | STM32 | — |
| [STM32_GoogleSheetsLogger](./STM32_GoogleSheetsLogger) | STM32 | [AC06 Wi-Fi Mary（生産終了）](https://docs.leafony.com/leaf/communication/ac06/) |
| [STM32_Human_Sensing](./STM32_Human_Sensing) | STM32 | — |
| [STM32_LCD-SW_test](./STM32_LCD-SW_test) | STM32 | — |
| [STM32_Logger_Beacon](./STM32_Logger_Beacon) | STM32 | [STM32 Logger Beacon](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_logger_ble_beacon/) |
| [STM32_LoRa_4-Sensors_Transmitter](./STM32_LoRa_4-Sensors_Transmitter) | STM32 | [STM32 LoRa クイックスタート](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_tx_sensors/) |
| [STM32_LoRa_ATECC608A_0_Config](./STM32_LoRa_ATECC608A_0_Config) | STM32 | [STM32 LoRa 署名付き通信](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_signed_communication/) |
| [STM32_LoRa_ATECC608A_1_Sign](./STM32_LoRa_ATECC608A_1_Sign) | STM32 | [STM32 LoRa 署名付き通信](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_signed_communication/) |
| [STM32_LoRa_ATECC608A_2_Verify](./STM32_LoRa_ATECC608A_2_Verify) | STM32 | [STM32 LoRa 署名付き通信](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_signed_communication/) |
| [STM32_LoRa_ATECC608A_3_SignedTransfer](./STM32_LoRa_ATECC608A_3_SignedTransfer) | STM32 | [STM32 LoRa 署名付き通信](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_signed_communication/) |
| [STM32_LoRa_ATECC608A_4_VerifyReceiving](./STM32_LoRa_ATECC608A_4_VerifyReceiving) | STM32 | [STM32 LoRa 署名付き通信](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_signed_communication/) |
| [STM32_LoRa_Receiver](./STM32_LoRa_Receiver) | STM32 | [STM32 LoRa メッセージ通信](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_tx/) |
| [STM32_LoRa_Receiver_LCD](./STM32_LoRa_Receiver_LCD) | STM32 | [STM32 LoRa クイックスタート](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_tx_sensors/) |
| [STM32_LoRa_Transmitter](./STM32_LoRa_Transmitter) | STM32 | [STM32 LoRa メッセージ通信](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_lora_tx/) |
| [STM32_LTE-M_4-Sensors](./STM32_LTE-M_4-Sensors) | STM32 | [STM32 セルラー通信クイックスタート](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/lte-m_soracom_1/) |
| [STM32_Sensors_Beacon](./STM32_Sensors_Beacon) | STM32 | — |
| [STM32_Simple_Beacon](./STM32_Simple_Beacon) | STM32 | [STM32 Simple BLE Beacon](https://docs.leafony.com/examples/advanced/stm32-mcu/stm32/stm32_simple_ble_beacon/) |
| [STM32_Sound_Level_Meter](./STM32_Sound_Level_Meter) | STM32 | — |
| [STM32_UART_test](./STM32_UART_test) | STM32 | — |
| [Thermo-Hygrometer](./Thermo-Hygrometer) | STM32 / AVR | [温湿度センサ読み取り](https://docs.leafony.com/examples/beginner/stm32-mcu/basic/temp_humid_sensors/)<br>[温湿度センサ読み取り](https://docs.leafony.com/examples/beginner/avr-mcu/basic/temp_humid_sensors/) |
| [Thermo-Hygrometer_2](./Thermo-Hygrometer_2) | — | — |
| [toneMelody_LED_Twinkle](./toneMelody_LED_Twinkle) | — | — |

PlatformIOで使う場合は [platformio-sample-projects](https://github.com/leafony/platformio-sample-projects) も参照してください。

## お問い合わせ

質問や不具合の報告は [Leafony Docsの質問フォーム](https://docs.leafony.com/questions/ask/) からお寄せください。

## ライセンス

[MIT](LICENSE)
