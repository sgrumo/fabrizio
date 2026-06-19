defmodule Fabrizio.Repo do
  use Ecto.Repo,
    otp_app: :fabrizio,
    adapter: Ecto.Adapters.Postgres
end
