package app.nexustm.mobile;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/assets/index.html";
    private static final int IMPORT = 40, EXPORT = 41;
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private String pendingExport;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        web.addJavascriptInterface(new ExportBridge(), "NexusAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                WebResourceResponse response = loader.shouldInterceptRequest(req.getUrl());
                if (response != null) return response;
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Blocked", java.util.Collections.emptyMap(), new java.io.ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !HOME.equals(req.getUrl().toString());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = callback;
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                pick.setType("*/*");
                pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try { startActivityForResult(pick, IMPORT); }
                catch (Exception e) { chooser.onReceiveValue(null); chooser=null; }
                return true;
            }
        });
        web.loadUrl(HOME);
    }
    public class ExportBridge {
        @JavascriptInterface public void save(String filename, String data, String mime) {
            runOnUiThread(() -> {
                if (!HOME.equals(web.getUrl()) || pendingExport != null || data == null || data.length() > 20000000) {
                    Toast.makeText(MainActivity.this, "Export unavailable or too large", Toast.LENGTH_SHORT).show(); return;
                }
                pendingExport=data;
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(mime != null && mime.equals("application/json") ? mime : "text/plain");
                intent.putExtra(Intent.EXTRA_TITLE, filename == null ? "nexus-export.txt" : filename.replaceAll("[^a-zA-Z0-9._-]", "_"));
                try { startActivityForResult(intent, EXPORT); }
                catch(Exception e) { pendingExport=null; Toast.makeText(MainActivity.this,"Export unavailable",Toast.LENGTH_SHORT).show(); }
            });
        }
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request,result,data);
        if(request==IMPORT && chooser!=null) {
            Uri[] selected=null;
            if(result==RESULT_OK && data!=null) {
                if(data.getClipData()!=null) {
                    selected=new Uri[data.getClipData().getItemCount()];
                    for(int i=0;i<selected.length;i++) selected[i]=data.getClipData().getItemAt(i).getUri();
                } else if(data.getData()!=null) selected=new Uri[]{data.getData()};
            }
            chooser.onReceiveValue(selected); chooser=null;
        }
        if(request==EXPORT) {
            String value=pendingExport; pendingExport=null;
            if(result==RESULT_OK && data!=null && data.getData()!=null && value!=null) {
                try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")) {
                    if(out==null) throw new java.io.IOException("No output");
                    out.write(value.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this,"Export saved",Toast.LENGTH_SHORT).show();
                } catch(Exception e) { Toast.makeText(this,"Export failed",Toast.LENGTH_SHORT).show(); }
            }
        }
    }
    @Override public void onBackPressed() {
        new AlertDialog.Builder(this).setMessage("Close Nexus? Your saved project data remains on this device.")
            .setNegativeButton("Cancel",null).setPositiveButton("Close",(d,w)->finish()).show();
    }
    @Override protected void onDestroy() {
        if(chooser!=null) chooser.onReceiveValue(null);
        if(web!=null) { web.removeJavascriptInterface("NexusAndroid"); web.destroy(); }
        super.onDestroy();
    }
}
