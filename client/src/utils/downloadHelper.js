const handleDownload = (fileId, fileName) => {
    if (!fileId) return;

    const downloadUrl = `/api/files/download/${fileId}`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export default handleDownload;