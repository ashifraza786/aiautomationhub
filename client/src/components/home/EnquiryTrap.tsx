// Place inside the public form. Pass readTrap(form) as websiteCheck before resetting it.
export function EnquiryTrap() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-10000px",
        width: 1,
        height: 1,
        overflow: "hidden",
      }}
    >
      <label>
        Leave this field empty
        <input
          name="websiteCheck"
          autoComplete="off"
          tabIndex={-1}
          maxLength={255}
        />
      </label>
    </div>
  );
}
export function readTrap(form: HTMLFormElement) {
  return String(new FormData(form).get("websiteCheck") ?? "").slice(0, 255);
}
