export const CLOUDINARY_CLOUD_NAME = "dopx15jpp";
export const CLOUDINARY_UPLOAD_PRESET = "soldex";

export async function uploadMedia(file) {
  if (!CLOUDINARY_CLOUD_NAME || CLOUDINARY_CLOUD_NAME === "YOUR_CLOUD_NAME") {
    throw new Error("Configure CLOUDINARY_CLOUD_NAME dans js/cloudinary-config.js");
  }
  if (!CLOUDINARY_UPLOAD_PRESET || CLOUDINARY_UPLOAD_PRESET === "YOUR_UNSIGNED_UPLOAD_PRESET") {
    throw new Error("Configure CLOUDINARY_UPLOAD_PRESET dans js/cloudinary-config.js");
  }

  var form = new FormData();
  form.append("file", file);
  form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  var response = await fetch("https://api.cloudinary.com/v1_1/" + encodeURIComponent(CLOUDINARY_CLOUD_NAME) + "/auto/upload", {
    method: "POST",
    body: form
  });
  var result = await response.json().catch(function () { return {}; });

  if (!response.ok) {
    throw new Error(result.error && result.error.message ? result.error.message : "Échec de l’envoi du fichier.");
  }

  if (!result.secure_url) throw new Error("Cloudinary n’a retourné aucune URL sécurisée.");

  return {
    secureUrl: result.secure_url,
    publicId: result.public_id || null,
    resourceType: result.resource_type || null,
    format: result.format || null,
    bytes: result.bytes || null,
    width: result.width || null,
    height: result.height || null
  };
}

window.SoldexCloudinary = {
  cloudName: CLOUDINARY_CLOUD_NAME,
  uploadPreset: CLOUDINARY_UPLOAD_PRESET,
  uploadMedia: uploadMedia
};
