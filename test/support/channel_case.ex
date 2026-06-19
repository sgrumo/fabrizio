defmodule FabrizioWeb.ChannelCase do
  use ExUnit.CaseTemplate

  using do
    quote do
      import Phoenix.ChannelTest
      import FabrizioWeb.ChannelCase

      @endpoint FabrizioWeb.Endpoint
    end
  end

  setup tags do
    Fabrizio.DataCase.setup_sandbox(tags)
    :ok
  end
end
