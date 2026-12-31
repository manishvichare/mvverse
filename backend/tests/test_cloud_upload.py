import io
import unittest
from unittest.mock import Mock, patch

from starlette.datastructures import Headers, UploadFile

from app.utils import file_upload


class CloudUploadTests(unittest.TestCase):
    def test_upload_returns_public_object_url(self):
        upload = UploadFile(
            file=io.BytesIO(b"sample"),
            filename="certificate.pdf",
            headers=Headers({"content-type": "application/pdf"}),
        )
        client = Mock()
        with patch.object(file_upload.settings, "STORAGE_DRIVER", "s3"), \
             patch.object(file_upload.settings, "S3_BUCKET", "portfolio"), \
             patch.object(file_upload.settings, "S3_PUBLIC_BASE_URL", "https://files.example.com"), \
             patch.object(file_upload, "_s3_client", return_value=client):
            url = file_upload.save_upload(upload, "documents", is_document=True)
        self.assertTrue(url.startswith("https://files.example.com/documents/"))
        self.assertTrue(url.endswith(".pdf"))
        client.upload_fileobj.assert_called_once()
        self.assertEqual(client.upload_fileobj.call_args.args[1], "portfolio")


if __name__ == "__main__":
    unittest.main()
