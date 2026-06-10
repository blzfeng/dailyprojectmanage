using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Threading;

class Program
{
    static readonly int BackendPort = 5173;
    static readonly string JarName = "daily-project-manage-1.0.0.jar";
    static readonly string ResourceName = "daily-project-manage-1.0.0.jar";
    static string ExtractDir;

    static void Main(string[] args)
    {
        Console.OutputEncoding = System.Text.Encoding.UTF8;
        Console.Title = "DailyProjectManage Launcher";

        PrintBanner();

        // 0. Prepare temp directory and extract JAR
        ExtractDir = Path.Combine(Path.GetTempPath(), "DailyProjectManage");
        var jarPath = Path.Combine(ExtractDir, JarName);

        if (!Directory.Exists(ExtractDir))
        {
            Directory.CreateDirectory(ExtractDir);
        }

        Console.WriteLine("  [信息] 提取 JAR 到: " + ExtractDir);
        ExtractEmbeddedJar(jarPath);

        Console.WriteLine();

        // 1. Check Java
        if (!CheckJava())
        {
            PauseAndExit(1);
        }

        // 2. Kill conflicting port
        KillPort(BackendPort);

        // 3. Start backend
        Console.WriteLine("  [启动] 后端服务 (http://localhost:5173) ...");
        Console.WriteLine();

        var backendProc = StartProcess("java", $"-jar \"{jarPath}\"", ExtractDir);

        // 4. Wait & open browser
        Console.WriteLine("  [等待] 服务启动中，5秒后打开浏览器...");
        Thread.Sleep(5000);
        OpenUrl("http://localhost:5173");

        Console.WriteLine();
        Console.WriteLine("  ╔════════════════════════════════════════╗");
        Console.WriteLine("  ║         启动完成!                     ║");
        Console.WriteLine("  ║  后端: http://localhost:5173          ║");
        Console.WriteLine("  ║  按任意键停止服务并退出               ║");
        Console.WriteLine("  ╚════════════════════════════════════════╝");
        Console.WriteLine();

        Console.ReadKey();

        // 5. Cleanup
        Console.WriteLine();
        Console.WriteLine("  [停止] 正在关闭服务...");
        CleanupProc(backendProc);
        KillPort(BackendPort);
        Console.WriteLine("  [完成] 已退出");
    }

    static void ExtractEmbeddedJar(string destPath)
    {
        // Skip extraction if already exists and same size
        var assembly = Assembly.GetExecutingAssembly();
        using var stream = assembly.GetManifestResourceStream(ResourceName);
        if (stream == null)
        {
            Console.WriteLine($"  [x] 内嵌资源 {ResourceName} 未找到");
            PauseAndExit(1);
        }

        if (File.Exists(destPath) && new FileInfo(destPath).Length == stream.Length)
        {
            Console.WriteLine("  [√] JAR 已存在，跳过提取");
            return;
        }

        Console.WriteLine("  [提取] 正在解压 JAR ...");
        using var fileStream = File.Create(destPath);
        stream.CopyTo(fileStream);
        Console.WriteLine("  [√] JAR 提取完成");
    }

    static void PrintBanner()
    {
        Console.WriteLine();
        Console.WriteLine("  ╔═══════════════════════════════════════╗");
        Console.WriteLine("  ║   DailyProjectManage 启动器 v1.0     ║");
        Console.WriteLine("  ╚═══════════════════════════════════════╝");
        Console.WriteLine();
    }

    static bool CheckJava()
    {
        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = "java",
                Arguments = "--version",
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi)!;
            var output = proc.StandardError.ReadToEnd() + proc.StandardOutput.ReadToEnd();
            proc.WaitForExit(3000);
            if (proc.ExitCode == 0)
            {
                var ver = output.Trim().Split('\n')[0];
                Console.WriteLine($"  [√] {ver}");
                return true;
            }
        }
        catch { }

        Console.WriteLine("  [x] 未检测到 Java，请先安装 JDK 17+");
        Console.WriteLine("  下载地址: https://adoptium.net/");
        return false;
    }

    static void KillPort(int port)
    {
        var rows = GetNetstatPids(port);
        foreach (var pid in rows)
        {
            if (pid > 0)
            {
                try
                {
                    var proc = Process.GetProcessById(pid);
                    Console.WriteLine($"  [!] 端口 {port} 被占用 (PID: {pid})，正在关闭...");
                    proc.Kill(true);
                    proc.WaitForExit(3000);
                    Console.WriteLine($"  [√] 端口 {port} 已释放");
                }
                catch { }
            }
        }
    }

    static List<int> GetNetstatPids(int port)
    {
        var pids = new List<int>();
        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = "netstat",
                Arguments = "-aon",
                RedirectStandardOutput = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            using var proc = Process.Start(psi)!;
            var output = proc.StandardOutput.ReadToEnd();
            proc.WaitForExit(3000);

            foreach (var line in output.Split('\n'))
            {
                if (line.Contains($":{port}") && line.Contains("LISTENING"))
                {
                    var parts = line.Trim().Split(new[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries);
                    if (parts.Length >= 5 && int.TryParse(parts[4], out int pid))
                    {
                        pids.Add(pid);
                    }
                }
            }
        }
        catch { }
        return pids;
    }

    static Process StartProcess(string fileName, string arguments, string workingDir)
    {
        var psi = new ProcessStartInfo
        {
            FileName = fileName,
            Arguments = arguments,
            WorkingDirectory = workingDir,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true
        };
        var proc = Process.Start(psi)!;
        return proc;
    }

    static void CleanupProc(Process proc)
    {
        try
        {
            if (!proc.HasExited)
            {
                proc.Kill(true);
                proc.WaitForExit(3000);
            }
        }
        catch { }
    }

    static void OpenUrl(string url)
    {
        try
        {
            Process.Start(new ProcessStartInfo
            {
                FileName = url,
                UseShellExecute = true
            });
        }
        catch { }
    }

    static void PauseAndExit(int code)
    {
        Console.WriteLine();
        Console.Write("  按任意键退出...");
        Console.ReadKey();
        Environment.Exit(code);
    }
}
