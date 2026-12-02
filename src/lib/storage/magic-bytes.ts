/**
 * Validates raw leading file bytes against the declared MIME type to block
 * Content-Type spoofing (e.g. HTML/JS/EXE renamed to .png or .pdf).
 */
export function verifyMagicBytes(bytes: Uint8Array, expectedMime: string): boolean {
  const mime = expectedMime.split(";")[0]?.trim().toLowerCase() ?? "";

  if (mime === "application/pdf") {
    // %PDF-
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  if (mime === "image/png") {
    // 89 50 4E 47 0D 0A 1A 0A
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return bytes.length >= sig.length && sig.every((b, i) => bytes[i] === b);
  }

  if (mime === "image/jpeg") {
    // FF D8 FF
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mime === "image/webp") {
    // RIFF....WEBP
    if (bytes.length < 12) return false;
    const riff =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    return riff && webp;
  }

  if (mime === "image/avif") {
    // ....ftyp(avif|avis|mif1)
    if (bytes.length < 12) return false;
    const ftyp =
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70;
    if (!ftyp) return false;
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return brand === "avif" || brand === "avis" || brand === "mif1";
  }

  return false;
}
