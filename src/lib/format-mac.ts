export function formatMac(mac: string) {
  return mac.match(/.{2}/g)?.join(':').toUpperCase() ?? mac
}
