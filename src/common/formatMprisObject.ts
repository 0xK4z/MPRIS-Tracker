import { FormatedMPRISObject, MPRISObject } from "../types/types.js";


export const formatMprisObject = (rawData: MPRISObject) => {
    const durationFormatted = formatMicroSeconds(rawData['mpris:length']);
    const positionFormatted = formatMicroSeconds(rawData.position);

    const formatedMPRISOject: FormatedMPRISObject = {
        title: rawData['xesam:title'],
        length: durationFormatted,
        position: positionFormatted,
        status: rawData.status,
        url: rawData['xesam:url']
    }

    return formatedMPRISOject;
}


const formatMicroSeconds = (microSeconds: bigint) => {
    const totalSeconds = Number(microSeconds) / 1e6;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    let parts: string[] = [];
    if(hours > 0) {
        parts.push(`${hours}h`)
    }
    parts.push(`${minutes}m`);
    parts.push(`${seconds.toString().padStart(2, '0')}s`);

    return parts.join(' ')
}