/**
 * Escapes characters for WiFi connection strings (colons, semicolons, commas, backslashes).
 */
const escapeWifiField = (val: string): string => {
  return val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/:/g, '\\:').replace(/,/g, '\\,');
};

/**
 * Generates a standard WiFi connection string.
 * Format: WIFI:S:SSID;T:WPA;P:PASSWORD;H:true;;
 */
export const generateWifiString = (
  ssid: string,
  password?: string,
  encryption: 'WPA' | 'WEP' | 'nopass' = 'nopass',
  isHidden: boolean = false
): string => {
  if (!ssid) return '';
  
  let wifiStr = `WIFI:S:${escapeWifiField(ssid)};`;
  
  if (encryption !== 'nopass' && password) {
    wifiStr += `T:${encryption};P:${escapeWifiField(password)};`;
  } else {
    wifiStr += `T:nopass;`;
  }
  
  if (isHidden) {
    wifiStr += `H:true;`;
  }
  
  wifiStr += ';';
  return wifiStr;
};

/**
 * Generates a vCard v3.0 string.
 */
export const generateVCardString = (data: {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  organization?: string;
  title?: string;
  url?: string;
}): string => {
  const parts = ['BEGIN:VCARD', 'VERSION:3.0'];
  
  const firstName = data.firstName || '';
  const lastName = data.lastName || '';
  
  if (firstName || lastName) {
    parts.push(`N:${lastName};${firstName};;;`);
    parts.push(`FN:${firstName} ${lastName}`.trim());
  }
  
  if (data.organization) {
    parts.push(`ORG:${data.organization}`);
  }
  
  if (data.title) {
    parts.push(`TITLE:${data.title}`);
  }
  
  if (data.phone) {
    parts.push(`TEL;TYPE=CELL:${data.phone}`);
  }
  
  if (data.email) {
    parts.push(`EMAIL;TYPE=PREF,INTERNET:${data.email}`);
  }
  
  if (data.url) {
    parts.push(`URL:${data.url}`);
  }
  
  parts.push('END:VCARD');
  return parts.join('\n');
};
