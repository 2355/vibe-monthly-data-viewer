import Link from "next/link";

export default function Forbidden() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">403 Forbidden</h1>
      <p className="text-muted-foreground">
        このページにアクセスする権限がありません。
      </p>
      <Link href="/" className="text-sm underline">
        トップページへ戻る
      </Link>
    </div>
  );
}
