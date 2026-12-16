# Protocole IoT MQTT — AquaSouss

## 1. Topics par exploitation (`farm_id`)
- Commandes backend -> ESP32 :
  - `aquasouss/{farm_id}/cmd/start`
  - `aquasouss/{farm_id}/cmd/stop`
  - `aquasouss/{farm_id}/cmd/emergency_stop`
  - `aquasouss/{farm_id}/cmd/schedule`
  - `aquasouss/{farm_id}/cmd/clock`
- Télémétrie et acquittements ESP32 -> backend :
  - `aquasouss/{farm_id}/ack` (contient `command_id`, `status`: `CONFIRMED` | `REJECTED`)
  - `aquasouss/{farm_id}/telemetry` (état pompe PM, vannes EV1-EV3, pression, bassin, batteries, humidité)
  - `aquasouss/{farm_id}/alerts` (défauts sécurité locaux)
  - `aquasouss/{farm_id}/heartbeat`

## 2. Modifications requises sur le firmware Wokwi V8 (`sketch.ino`)
Le prototype V8 actuel n'a ni Wi-Fi ni MQTT et utilise des puces custom Wokwi (`radio.chip.c`, `station.chip.c`) pour émuler la radio. Pour le connecter au backend :
1. Ajouter `WiFi.h` et `PubSubClient.h` dans `sketch.ino` et `libraries.txt`.
2. Connecter l'ESP32 au Wi-Fi (dans Wokwi : SSID `Wokwi-GUEST`) et au broker Mosquitto.
3. Dans le callback MQTT, traduire les messages JSON entrants vers les opcodes existants de `send(i, op, value)` (`op=1/2` programme, `op=3` horloge, `op=4` demande manuelle, `op=6` arrêt).
4. Conserver intacte la fonction `service()` locale afin que la sécurité physique (bassin <= 10 m³, pression < 1 ou > 4 bar, fuite > 5 m³/h, vanne bloquée) reste active même en cas de coupure Internet.
