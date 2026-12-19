export const toHHMMSS = (secs: number | string) => {
  const sec_num = parseInt(String(secs), 10);
  const hours = Math.floor(sec_num / 3600);
  const minutes = Math.floor(sec_num / 60) % 60;
  const seconds = sec_num % 60;

  return [hours, minutes, seconds]
    .map((v: number) => (v < 10 ? '0' + v : String(v)))
    .filter((v, i) => v !== '00' || i > 0)
    .join(':');
};

/** Local-time calendar day as YYYY-MM-DD, matching what the date pickers produce. */
export const toDateKey = (iso: string) => {
  const d = new Date(iso);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};
