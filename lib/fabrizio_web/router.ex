defmodule FabrizioWeb.Router do
  use FabrizioWeb, :router

  pipeline :api do
    plug :accepts, ["json"]
  end

  pipeline :browser do
    plug :accepts, ["html"]
    plug :fetch_session
    plug :fetch_live_flash
    plug :put_root_layout, html: {FabrizioWeb.Layouts, :root}
    plug :protect_from_forgery
    plug :put_secure_browser_headers
  end

  pipeline :authenticated do
    plug FabrizioWeb.Plugs.Auth
  end

  # Health & Metrics
  forward("/health", FabrizioWeb.Health.Router)

  # Public API
  scope "/api", FabrizioWeb do
    pipe_through :api
  end

  # Authenticated API
  scope "/api", FabrizioWeb do
    pipe_through [:api, :authenticated]
  end

  # Admin (browser + LiveView)
  scope "/admin", FabrizioWeb do
    pipe_through :browser

    live_session :admin, on_mount: [FabrizioWeb.Live.AuthHook] do
      # Admin LiveViews go here
    end
  end

  # Metrics dashboard (telemetry_ui)
  if Application.compile_env(:fabrizio, :dev_routes) do
    scope "/dev" do
      pipe_through :browser
    end
  end
end
