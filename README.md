# ぴにょぐらむ撮影会 プロジェクト

## プロジェクト概要
ぴにょぐらむ撮影会の公式ウェブサイトです。プロの撮影会イベントとフォトコンテストを提供しています。

## フォルダ構成

```
pinyogram_lp/
├── index.html                     # メインページ（ランディング）
├── server.js                     # Express ベースのバックエンドエントリ
├── .env.example                  # 環境変数テンプレート
├── config/                       # サーバー設定ファイル
├── controllers/                  # 今後実装するコントローラー
├── middleware/                   # 共通ミドルウェア
├── models/                       # 今後実装する ORM モデル
├── routes/                       # ルーティング定義
├── services/                     # サービスレイヤー
├── scripts/                      # 初期化スクリプト群（今後実装）
├── event/                         # イベント関連
│   ├── index.html                 # イベント一覧ページ
│   ├── event-detail.html          # イベント詳細ページ
│   ├── assets/                    # イベント専用アセット
│   │   ├── images/
│   │   │   ├── events/            # イベント画像
│   │   │   ├── hero/              # ヒーロー画像
│   │   │   └── models/            # モデル画像
│   │   └── icons/
│   ├── css/                       # イベント専用CSS
│   ├── js/                        # イベント専用JS
│   └── data/
│       └── events.json            # イベントデータ
├── contest/                       # コンテスト関連
│   ├── contest.html               # コンテストページ
│   ├── assets/                    # コンテスト専用アセット
│   │   ├── images/
│   │   │   ├── contests/          # コンテスト画像
│   │   │   │   ├── banners/       # バナー画像
│   │   │   │   ├── prizes/        # 賞品画像
│   │   │   │   ├── winners/       # 受賞者画像
│   │   │   │   └── themes/        # テーマ画像
│   │   │   └── submissions/       # ユーザー応募作品
│   │   │       ├── 2025/          # 年別フォルダ
│   │   │       └── sample/        # サンプル作品
│   │   └── icons/
│   ├── css/
│   └── js/
├── shared/                        # 共通リソース
│   ├── css/                       # 共通CSS
│   ├── js/                        # 共通JS
│   └── assets/
│       └── images/
│           └── common/            # 共通画像
└── README.md                      # このファイル
```

## 機能

### イベント機能
- イベント一覧表示
- イベント詳細ページ
- カレンダー表示
- 予約システム

### コンテスト機能
- フォトコンテスト一覧
- 応募作品ギャラリー
- 受賞作品表示
- 応募システム

## 技術スタック
- HTML5
- CSS3
- JavaScript (ES6+)
- Font Awesome
- レスポンシブデザイン

## 開発環境
- Node.js
- npm

## セットアップ
1. リポジトリをクローン
2. `cp .env.example .env` で環境変数ファイルを作成し、必要な値を設定
3. `npm install` で依存関係をインストール
4. フロントエンドのみを確認したい場合は `npm run dev:frontend` を実行し、ブラウザで `http://127.0.0.1:4173` を開く
5. バックエンドを含めて確認する場合は `npm run dev` を実行し、`http://localhost:3000` にアクセス

> **Note**: ネットワーク制限などで `npm install` が失敗する場合は、プロキシ設定や npm registry 設定を確認してください。

### フロントエンド開発サーバーの使い方
- `npm run dev:frontend` 実行後、`http://127.0.0.1:4173` にアクセスするとトップページや `event/`、`contest/` 配下の HTML をそのまま確認できます。
- `.env` に `FRONTEND_PORT` や `FRONTEND_HOST` を設定すると、チームで共有しやすいポート番号／ホスト名に変更できます。
- Express ベースの軽量サーバーのため、バックエンドやデータベースのセットアップを待たずに UI プロトタイピングを進められます。

## サーバースクリプト
- `npm start`: 本番同等設定で Express サーバーを起動します。
- `npm run dev`: nodemon でホットリロードしながら開発サーバーを起動します。
- `npm run dev:frontend`: 静的アセットのみを Express ベースの軽量サーバーで配信し、バックエンド依存なしで UI を確認できます。`.env` の `FRONTEND_PORT`／`FRONTEND_HOST` で接続先を変更できます。
- `npm run lint`: 現時点ではプレースホルダーです（後続フェーズで ESLint 等を導入予定）。
- `npm run init-db`: Sequelize モデル定義に基づいてデータベーススキーマを同期します。`--force`（全再作成）や `--alter`（差分調整）オプションに対応しています。
- `npm run seed`: 初期データ（管理者・モデル認証情報、タグマスターなど）を投入します。`--reset-passwords` を付けると既存資格情報のパスワードも再生成されます。

## データベース初期化とシーディング手順
1. `.env` に `DATABASE_URL`（デフォルトは `sqlite://./data/database.db`）と初期ログイン情報（`ADMIN_INITIAL_*`、`MODEL_INITIAL_*`）を設定します。
2. `npm run init-db` を実行してテーブルを作成します。既存スキーマを作り直す場合は `npm run init-db -- --force` を利用してください。
3. `npm run seed` を実行してタグマスターと初期ユーザーを登録します。モデル初期パスワードは環境変数未設定時にランダム生成され、実行ログに出力されます。
4. CI や本番環境でも上記 2 つのコマンドを順に実行することで、同一スキーマと初期データを再現できます。

## Express サーバーの構成
- `config/app.js` でポート番号や CORS 設定などの基本構成を読み込みます。
- `routes/` 配下に API と静的配信のルーティングを集約します。
- `/api/health` でサーバーヘルスチェックが可能です。

## 認証とセッション運用

### 主要エンドポイント

| 種別 | HTTP | パス | 説明 |
| ---- | ---- | ---- | ---- |
| OAuth | GET | `/auth/google` | Google OAuth 2.0 認証開始 |
| OAuth | GET | `/auth/google/callback` | Google 認証後のコールバック。JSON でトークンを返却 |
| OAuth | GET | `/auth/line` | LINE Login 認証開始 |
| OAuth | GET | `/auth/line/callback` | LINE 認証後のコールバック。JSON でトークンを返却 |
| Local | POST | `/api/auth/model/login` | モデルアカウント向け ID/PW ログイン |
| Local | POST | `/api/auth/admin/login` | 管理アカウント向け ID/PW ログイン |
| API | GET | `/api/auth/session` | Bearer トークンで現在のセッション情報を取得 |
| API | POST | `/api/auth/logout` | 現在のセッションを失効 |
| API | POST | `/api/auth/password/change` | モデル／管理者がパスワード変更 |
| API | POST | `/api/auth/link-account` | ログイン済みユーザーが OAuth 資格情報を連携 |

### トークンとセッション

- ログイン成功時は `token`（JWT）と `expiresAt`、`user` 情報がレスポンスされます。
- 認証付き API 呼び出しでは `Authorization: Bearer <token>` ヘッダーを付与してください。
- `/api/auth/logout` で DB 上のセッションが削除され、トークンは以降無効になります。
- `.env` の `SESSION_TTL_HOURS` でセッショントークンの有効期限（既定 168h）を調整できます。
- 連続ログイン失敗の上限とロック時間は `AUTH_MAX_FAILED_ATTEMPTS`／`AUTH_LOCK_MINUTES` で制御します。

### フロントエンド連携ガイド

1. **モデル／管理者ログインフォーム**
   - `login_id` と `password` を POST で `/api/auth/model/login` または `/api/auth/admin/login` に送信。
   - 成功時に返る `token` をブラウザのセキュアストレージ（例: `sessionStorage`）に保持。
2. **OAuth ログイン**
   - Google/LINE ボタンで `/auth/google` または `/auth/line` にリダイレクト。
   - コールバック（別タブの場合は `window.opener.postMessage` 等でトークン受け渡し）を受け、共通ハンドラで保管。
3. **API 利用時の共通ヘッダー**
   - フロント共通の API クライアントで `Authorization` ヘッダーを自動付与する仕組みを追加。
4. **セッション確認と自動更新**
   - アプリ起動時に `/api/auth/session` を叩き、ログイン状態を復元。
   - エラー `invalid_token`／`session_expired` を受けたら再ログインを促す UI を表示。
5. **ログアウト UI**
   - `/api/auth/logout` を呼び、保存しているトークンを削除した上でログイン画面へ遷移。

### アカウント連携フロー

1. ログイン済みユーザーが OAuth ボタンで再度 `/auth/google?link=true` 等に遷移（フロント実装でクエリ付与）。
2. コールバックで受け取った `providerUserId` 等を `POST /api/auth/link-account` に送信し、外部資格情報を紐付け。
3. 既に別ユーザーと連携済みの場合は HTTP 409 と `provider_already_linked` エラーが返るため、警告表示。

## デプロイ
- Vercel対応
- 静的サイトとしてデプロイ可能

## ライセンス
© 2025 ぴにょぐらむ撮影会. All rights reserved.

## 開発フェーズ別要件チェックリスト

今後のバックエンド導入と機能拡張を安全に進めるため、フェーズごとの要件を以下のとおり定義します。各フェーズを着手・完了するときは、該当するチェックボックスに順番にチェックを入れて進めてください。

### フェーズF: フロントエンド基盤と UI プロトタイピング
- [x] フロント専用の開発サーバー（`npm run dev:frontend`）を用意し、`.env` でホスト／ポートを切り替えられるようにする。
- [ ] バックエンド未連携時に利用するモックデータとスタブ API を `/js/mocks/` 等に整理し、主要画面を単独で検証できるようにする。
- [ ] コンポーネント／スタイルガイドの共通ルールをドキュメント化し、フロント開発タスクの合意形成を行う。

### フェーズ0: リポジトリ整備と環境構築
- [x] Node.js/Express アプリの基盤ディレクトリ構成（`server.js`、`config/`、`models/` など）を追加し、既存の静的アセットと共存できるよう整理する。
- [x] `package.json` を更新してサーバー起動 (`npm run dev`/`npm start`)、DB 初期化、テスト実行などのスクリプトを登録する。
- [x] `.env` テンプレートと主要設定ファイル (`config/database.js` など) を作成し、必要な環境変数の説明を README に追記する。
- [x] 開発環境セットアップ手順を README に反映し、チーム内で共有する。

### フェーズ1: データ層と ORM 基盤
- [x] Sequelize を導入し、設計図に記載された全テーブルに対応するモデル定義を `models/` 配下に実装する。
- [x] `scripts/init-database.js` を作成し、SQLite を用いたローカル DB 初期化（スキーマ生成）が自動化されている。
- [x] `scripts/seed-data.js` を作成し、初期データ（管理者アカウント、モデルタグなど）の投入が再現可能になっている。
- [x] マイグレーション／シーディングの手順を README または専用ドキュメントに記載し、CI やローカルでの DB セットアップ方法を定義する。

### フェーズ2: 認証とユーザー管理
- [x] Passport を導入し、Google・LINE OAuth とモデル／管理者向けのローカル認証を構築する。
- [x] 認証系ルート（`/auth/*`, `/api/auth/*`）を追加し、セッション／JWT 管理ポリシーを `middleware/auth.js` で定義する。
- [x] ユーザー種別（general/model/admin）ごとのアクセス制御ルールを整理し、必要なルートに適用する。
- [x] フロントエンドのログイン UI（新規追加または既存ページの拡張）と認証 API との接続確認手順を用意する。

### フェーズ3: 写真管理とストレージ連携
- [ ] Multer を利用したファイルアップロード API（`/api/photos/upload`）を実装し、サイズ制限やファイル検証を行う。
- [ ] Cloudflare R2（S3 互換 API）と連携する `storageService.js` を整備し、画像を適切なパスで保存できるようにする。
- [ ] Sharp を用いてサムネイル・中サイズ画像を生成する `imageService.js` を実装し、アップロードフローに組み込む。
- [ ] `/api/photos` 系エンドポイント（一覧、詳細、更新、削除、復元）とビジネスロジック (`photoService.js`) を完成させる。
- [ ] フロントのギャラリー表示処理を API レスポンスで動的に描画できるよう段階的に更新する。

### フェーズ4: モデルページと統計機能
- [ ] モデルページ CRUD と統計エンドポイント（`/api/models/*`）を実装し、`modelService.js`・`statsService.js` にロジックを整理する。
- [ ] モデル統計キャッシュ（`model_stats` テーブル）の更新タイミングを定義し、写真アップロードやいいね操作時に反映する。
- [ ] 管理者 UI（既存ページの拡張または新ビュー）でモデル情報の作成・編集・公開設定を操作できるようにする。
- [ ] モデル詳細ページが API と連携して統計情報や写真一覧を表示できることを確認する。

### フェーズ5: いいね・コメント・閲覧履歴
- [ ] いいね API（`/api/photos/:id/like`）を実装し、重複防止や取り消し処理を含める。
- [ ] コメント CRUD（`/api/photos/:id/comments`、`/api/comments/:id`）とコメント履歴管理を実装する。
- [ ] 閲覧履歴／アクティビティログの記録処理をサービス層に追加し、必要なテーブル更新を行う。
- [ ] フロントエンドでいいね数・コメントがリアルタイムに反映されるよう UI を更新する（可能であれば SSE や WebSocket の検討も含む）。
- [ ] モデレーション機能（コメント非表示、写真の承認・非公開）を管理画面で操作できるようにする。

### フェーズ6: 管理・監査機能と運用整備
- [ ] 管理 API（タグ管理、一括操作、統計・ログ参照など）を `/api/admin/*` に実装し、適切な権限チェックを適用する。
- [ ] `middleware/rateLimiter.js` や `helmet` を導入してセキュリティ強化を図り、主要ルートで有効化する。
- [ ] アクセスログ／監査ログ出力を `utils/logger.js` と `admin_logs` テーブルに統合し、運用監査の要件を満たす。
- [ ] Jest + Supertest を用いた API テストスイートを整備し、主要ユースケースの回帰テストを自動化する。
- [ ] CI/CD パイプライン（GitHub Actions 等）で lint・テスト・ビルドを自動実行し、デプロイ前チェックを標準化する。

### フェーズ7: 運用リリース準備
- [ ] デプロイチェックリスト（環境変数、DB 初期化、OAuth 設定、R2 接続確認など）を最新版に更新する。
- [ ] 運用・保守手順書（トラブルシューティング、バックアップ、ユーザーサポートフロー）を作成する。
- [ ] 主要機能の E2E テスト（必要に応じて Playwright など）を実施し、リリース判定基準を満たすことを確認する。
- [ ] パフォーマンス・セキュリティ診断（例: 画像 CDN ルーティング、レート制限設定確認）を行い、懸念点がないことを記録する。
- [ ] リリースノートと移行計画を用意し、関係者への周知を完了する。
