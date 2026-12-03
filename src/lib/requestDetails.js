/**
 * Parse written address and emergency description from the stored description text.
 * RequestForm stores them as "Address: <addr>\n\nDetails: <details>".
 */
export function parseRequestDescription(description) {
  const raw = typeof description === "string" ? description.trim() : "";
  if (!raw) {
    return { writtenAddress: "", emergencyDescription: "" };
  }

  const addressMatch = raw.match(/(?:^|\n)Address:\s*([\s\S]*?)(?=\n\s*Details:|$)/i);
  const detailsMatch = raw.match(/(?:^|\n)Details:\s*([\s\S]*)$/i);

  if (addressMatch || detailsMatch) {
    return {
      writtenAddress: addressMatch ? addressMatch[1].trim() : "",
      emergencyDescription: detailsMatch ? detailsMatch[1].trim() : "",
    };
  }

  return {
    writtenAddress: "",
    emergencyDescription: raw,
  };
}
