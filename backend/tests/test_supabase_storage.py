import io
import unittest
from unittest.mock import patch

from starlette.datastructures import Headers, UploadFile

from app.utils import file_upload, supabase_storage


class NativeStorageTests(unittest.TestCase):
    def test_native_upload_returns_backend_path(self):
        file = UploadFile(file=io.BytesIO(b"pdf"), filename="cert.pdf",
                          headers=Headers({"content-type": "application/pdf"}))
        with patch.object(file_upload.settings, "STORAGE_DRIVER", "supabase"), \
             patch.object(supabase_storage, "upload", return_value="/api/uploads/files/documents/example.pdf") as upload:
            result = file_upload.save_upload(file, "documents", is_document=True)
        self.assertEqual(result, "/api/uploads/files/documents/example.pdf")
        self.assertEqual(upload.call_args.args[1:], (b"pdf", "application/pdf"))

    def test_native_upload_path(self):
        with patch.object(supabase_storage, "_request", return_value=(b"{}", "application/json")) as request:
            result = supabase_storage.upload("images/file.png", b"image", "image/png")
        self.assertEqual(result, "/api/uploads/files/images/file.png")
        self.assertTrue(request.call_args.args[0].startswith("object/"))


if __name__ == "__main__":
    unittest.main()
