cask "multilo" do
  version "2.0.199"
  sha256 "fa8abfe7e11f9870872842b2a41c631f69d4bd0dc1089aca6513fc81eceb6713"

  url "https://downloads.multilo.com/installers/macos/#{version}/Multilo-#{version}-mac-universal.dmg"
  name "Multilo"
  desc "AI writing environment for research papers, citations and documents"
  homepage "https://www.multilo.com/"

  livecheck do
    url "https://www.multilo.com/download/mac"
    strategy :header_match
  end

  auto_updates true
  depends_on macos: :ventura

  app "Multilo.app"

  uninstall quit: "com.multilo.app"

  zap trash: [
    "~/Library/Application Support/Multilo",
    "~/Library/Caches/com.multilo.app*",
    "~/Library/Preferences/com.multilo.app.plist",
  ]
end
