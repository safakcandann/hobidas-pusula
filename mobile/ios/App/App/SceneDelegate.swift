import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = FieldController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
        if connectionOptions.urlContexts.isEmpty, let item = connectionOptions.shortcutItem {
            _ = launch(item)
        }
    }

    private func launch(_ item: UIApplicationShortcutItem) -> Bool {
        let paths = ["com.hobidas.pusula.map": "map", "com.hobidas.pusula.gear": "gear"]
        guard let path = paths[item.type], let url = URL(string: "hobidas-launch://" + path) else { return false }
        return ApplicationDelegateProxy.shared.application(UIApplication.shared, open: url, options: [:])
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem,
                     completionHandler: @escaping (Bool) -> Void) {
        completionHandler(launch(shortcutItem))
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

import MetricKit

final class FieldController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        bridge?.registerPluginInstance(FieldHealth())
    }
}

@objc(FieldHealth)
public final class FieldHealth: CAPPlugin, CAPBridgedPlugin, MXMetricManagerSubscriber {
    public let identifier = "FieldHealth"
    public let jsName = "FieldHealth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "snapshot", returnType: CAPPluginReturnPromise)
    ]
    private let counters = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)
        .first?.appendingPathComponent("hp-health2.json")

    public override func load() {
        MXMetricManager.shared.add(self)
    }
    deinit { MXMetricManager.shared.remove(self) }

    private func history() -> [String:Int] {
        guard let url = counters, let data = try? Data(contentsOf: url),
              let result = try? JSONDecoder().decode([String:Int].self, from: data) else { return [:] }
        return result
    }

    public func didReceive(_ payloads: [MXDiagnosticPayload]) {
        let crashes = payloads.reduce(0) { $0 + ($1.crashDiagnostics?.count ?? 0) }
        let hangs = payloads.reduce(0) { $0 + ($1.hangDiagnostics?.count ?? 0) }
        DispatchQueue.main.async {
            guard let url = self.counters else { return }
            var totals = self.history()
            totals["crashes", default: 0] += crashes
            totals["hangs", default: 0] += hangs
            try? JSONEncoder().encode(totals).write(to: url, options: .atomic)
        }
    }

    @objc public func snapshot(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let device = UIDevice.current
            let wasEnabled = device.isBatteryMonitoringEnabled
            device.isBatteryMonitoringEnabled = true
            var output: [String:Any] = self.history()
            output["battery"] = Int((device.batteryLevel * 100).rounded())
            output["charging"] = device.batteryState != .unplugged
            device.isBatteryMonitoringEnabled = wasEnabled
            call.resolve(output)
        }
    }
}
