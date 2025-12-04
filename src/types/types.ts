export type playbackStatus = 'Playing' | 'Paused' | 'Stopped' | 'Unknown';
export type position = bigint;

export type MPRISObject = {
    'mpris:length': bigint;
    'xesam:title': string;
    'xesam:url': string;
    status: playbackStatus;
    position: bigint;
}

export type FormatedMPRISObject = {
    title: string;
    length: string;
    position: string;
    status: playbackStatus;
    url: string;
}