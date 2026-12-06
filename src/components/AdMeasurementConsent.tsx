export default function AdMeasurementConsent() {
  return (
    <label className="ad-measurement-consent">
      <input type="checkbox" name="adsMeasurementConsent" />
      <span>Optional. I agree to share a hashed version of my mobile number with Google Ads to measure which ads led to my enquiry.</span>
    </label>
  );
}
