// Indian mobile number: +91 fix, uske baad theek 10 digit

// Sirf digits rakhta hai aur paste kiye gaye +91 / 0 ko hata deta hai
export function cleanPhone(value) {
  let d = String(value || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

export const isPhone = (value) => /^\d{10}$/.test(value);

export default function PhoneInput({ value, onChange, ...props }) {
  return (
    <div className="phone">
      <span>+91</span>
      <input
        type="tel"
        inputMode="numeric"
        pattern="[0-9]{10}"
        title="10 digit ka mobile number daalein"
        placeholder="10-digit number"
        value={cleanPhone(value).slice(0, 10)}
        onChange={(e) => onChange(cleanPhone(e.target.value).slice(0, 10))}
        {...props}
      />
    </div>
  );
}
