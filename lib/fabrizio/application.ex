defmodule Fabrizio.Application do
  @moduledoc false

  use Application

  @impl true
  def start(_type, _args) do
    children =
      [
        FabrizioWeb.Telemetry,
        Fabrizio.Repo,
        telemetry_ui_child(),
        {DNSCluster, query: Application.get_env(:fabrizio, :dns_cluster_query) || :ignore},
        {Phoenix.PubSub, name: Fabrizio.PubSub},
        {Registry, keys: :unique, name: Fabrizio.Registry},
        {DynamicSupervisor, name: Fabrizio.DynamicSupervisor, strategy: :one_for_one},
        FabrizioWeb.Endpoint
      ]
      |> Enum.reject(&is_nil/1)

    opts = [strategy: :one_for_one, name: Fabrizio.Supervisor]
    Supervisor.start_link(children, opts)
  end

  @impl true
  def config_change(changed, _new, removed) do
    FabrizioWeb.Endpoint.config_change(changed, removed)
    :ok
  end

  defp telemetry_ui_child do
    if Application.get_env(:fabrizio, :telemetry_ui_enabled, false) do
      {TelemetryUI, telemetry_ui_config()}
    end
  end

  defp telemetry_ui_config do
    [
      metrics: FabrizioWeb.Telemetry.metrics(),
      theme: %{title: "Fabrizio Metrics"},
      backend: %TelemetryUI.Backend.EctoPostgres{repo: Fabrizio.Repo}
    ]
  end
end
