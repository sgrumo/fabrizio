defmodule FabrizioWeb.Health.Router do
  use Plug.Router

  plug :match
  plug :dispatch

  @checks [
    %PlugCheckup.Check{
      name: "database",
      module: FabrizioWeb.Health.Checks,
      function: :database
    }
  ]

  forward("/",
    to: PlugCheckup,
    init_opts: PlugCheckup.Options.new(checks: @checks, json_encoder: Jason)
  )
end
