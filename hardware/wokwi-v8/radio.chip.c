#include "wokwi-api.h"
#include <stdlib.h>
#include <stdio.h>
typedef struct {pin_t cmd[3],tx[3],rx[3],ack[3],enable;timer_t timer;} state_t;
static void tick(void *data){state_t*s=data;for(int i=0;i<3;i++){bool ok=pin_read(s->enable);pin_write(s->tx[i],ok&&pin_read(s->cmd[i]));pin_write(s->ack[i],ok&&pin_read(s->rx[i]));}}
void chip_init(void){state_t*s=calloc(1,sizeof(*s));char n[16];for(int i=0;i<3;i++){sprintf(n,"CMD%d",i+1);s->cmd[i]=pin_init(n,INPUT);sprintf(n,"TX%d",i+1);s->tx[i]=pin_init(n,OUTPUT_LOW);sprintf(n,"RX%d",i+1);s->rx[i]=pin_init(n,INPUT);sprintf(n,"ACK%d",i+1);s->ack[i]=pin_init(n,OUTPUT_LOW);}s->enable=pin_init("ENABLE",INPUT);const timer_config_t c={.callback=tick,.user_data=s};s->timer=timer_init(&c);timer_start(s->timer,2000,true);}
